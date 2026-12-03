// Blueprint Section 9 & 10: Unified API Client
const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
const WS_BASE = import.meta.env.VITE_WS_URL || "ws://localhost:8000/ws/alerts";

export function getAuthHeaders() {
  const token = localStorage.getItem("spd_token") || localStorage.getItem("smartpay_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("spd_token") || localStorage.getItem("smartpay_token");
  
  // Normalize path if BASE already contains /api/v1
  let normalizedPath = path.startsWith("/") ? path : `/${path}`;
  let baseClean = BASE.replace(/\/+$/, "");
  if (baseClean.endsWith("/api/v1") && normalizedPath.startsWith("/api/v1")) {
    normalizedPath = normalizedPath.replace(/^\/api\/v1/, "");
  }
  const url = `${baseClean}${normalizedPath}`;

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });

  if (res.status === 401) {
    localStorage.removeItem("spd_token");
    localStorage.removeItem("spd_role");
    localStorage.removeItem("smartpay_token");
    localStorage.removeItem("smartpay_user");
    window.location.href = "/login";
    return;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let errorMsg = "Something went wrong. Please try again.";
    if (typeof data.detail === "string") {
      errorMsg = data.detail;
    } else if (Array.isArray(data.detail)) {
      errorMsg = data.detail.map((d) => d.msg || (typeof d === "string" ? d : JSON.stringify(d))).join(" • ");
    } else if (data.detail && typeof data.detail === "object") {
      errorMsg = data.detail.msg || data.detail.message || JSON.stringify(data.detail);
    } else if (typeof data.message === "string") {
      errorMsg = data.message;
    } else if (typeof data.error === "string") {
      errorMsg = data.error;
    }
    throw new Error(errorMsg);
  }
  return data;
}

// Blueprint Section 9 exports
export const login = (email, password) => api("/auth/login", { method: "POST", body: { email, password } });
export const pay = (p) => api("/payments", { method: "POST", body: p });
export const getStats = () => api("/stats");
export const getAlerts = () => api("/alerts");
export const decide = (id, action, note) => api("/alerts/" + id + "/decision", { method: "POST", body: { action, note } });
export const getTransactions = (status) => api("/transactions" + (status ? `?status=${status}` : ""));
export const simulateLiveTransaction = (type = "random") => api("/transactions/simulate", { method: "POST", body: { type } });

// Full client helper for legacy / advanced components
export async function apiRequest(endpoint, options = {}) {
  return api(endpoint, options);
}

// WebSocket client with auto-reconnection
export class AlertWebSocket {
  constructor(onMessage, onStatusChange) {
    this.onMessage = onMessage;
    this.onStatusChange = onStatusChange;
    this.ws = null;
    this.reconnectTimer = null;
    this.isExplicitlyClosed = false;
  }

  connect() {
    this.isExplicitlyClosed = false;
    try {
      this.ws = new WebSocket(WS_BASE);

      this.ws.onopen = () => {
        if (this.onStatusChange) this.onStatusChange(true);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (this.onMessage) this.onMessage(data);
        } catch (e) {
          // ignore non-json
        }
      };

      this.ws.onclose = () => {
        if (this.onStatusChange) this.onStatusChange(false);
        if (!this.isExplicitlyClosed) {
          this.reconnectTimer = setTimeout(() => this.connect(), 3000);
        }
      };

      this.ws.onerror = () => {
        if (this.onStatusChange) this.onStatusChange(false);
      };
    } catch (e) {
      if (this.onStatusChange) this.onStatusChange(false);
      this.reconnectTimer = setTimeout(() => this.connect(), 4000);
    }
  }

  close() {
    this.isExplicitlyClosed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.ws) this.ws.close();
  }
}
