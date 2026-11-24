import { useEffect, useRef, useState } from "react";

export default function useLiveFeed(limit = 30) {
  const [events, setEvents] = useState([]);
  const [online, setOnline] = useState(false);
  const retry = useRef(0);

  useEffect(() => {
    let ws, timer, closed = false;
    const connect = () => {
      try {
        ws = new WebSocket(import.meta.env.VITE_WS_URL || "ws://localhost:8000/ws/alerts");
        ws.onopen = () => {
          setOnline(true);
          retry.current = 0;
        };
        ws.onmessage = (m) => {
          try {
            const data = JSON.parse(m.data);
            const item = data.transaction || (data.type === "tx" ? data : data);
            setEvents((prev) => [item, ...prev].slice(0, limit));
          } catch (e) {
            console.error("WS Parse error", e);
          }
        };
        ws.onclose = () => {
          setOnline(false);
          if (!closed) {
            timer = setTimeout(connect, Math.min(1000 * 2 ** retry.current++, 15000));
          }
        };
        ws.onerror = () => {
          setOnline(false);
        };
      } catch (err) {
        setOnline(false);
        if (!closed) {
          timer = setTimeout(connect, 3000);
        }
      }
    };

    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      if (ws) ws.close();
    };
  }, [limit]);

  return { events, online };
}
