# Smart Payment Detection — SmartPay Guard Platform

> Full-stack payment fraud detection and explainable decision platform built according to the **11-Page UI/UX and Full-Stack Blueprint**.

---

## 1. System Architecture (Blueprint Section 2 & 10)

SmartPay Guard scores every digital transaction (UPI, Card, Wallet) in real-time, deciding within **< 300 ms** whether to **APPROVE**, challenge with extra verification (**REVIEW**), or **BLOCK** it, while generating explainable attribution reasons for customers and fraud analysts.

### Proposed Big Data Architecture Pipeline

```mermaid
flowchart TD
    A["Payment Transactions\n(UPI, Cards, Wallets)"] --> B["Apache Kafka\n(Real-time transaction streaming)"]
    B --> C["Apache Hadoop (HDFS)\n(Large-scale transaction storage)"]
    C --> D["Apache Hive\n(SQL-based analysis of transaction data)"]
    D --> E["Machine Learning — Fraud Detection\n(Identify suspicious transaction patterns)"]
    E --> F["React Dashboard\n(Display fraud alerts and analytics)"]
```

| Layer | Technology | Role & Pipeline Execution |
|---|---|---|
| **1. Payments** | FastAPI Gateways | Ingests UPI, Card, and Wallet payment transactions. |
| **2. Streaming** | **Apache Kafka** | Real-time transaction streaming topics: `payment-transactions`, `fraud-alerts`, `model-features`. High throughput with consumer offset tracking and zero message loss. |
| **3. Distributed Storage** | **Apache Hadoop (HDFS)** | Large-scale date-partitioned Parquet storage (`/user/smartpay/transactions/dt=YYYY-MM-DD/*.parquet`) with Snappy compression, 128 MB block size, and 3x replication factor. |
| **4. SQL Analytics** | **Apache Hive** | HiveQL external table catalog (`transactions_parquet`). Computes batch aggregations (fraud rate by method, hourly anomaly velocity, merchant risk, customer rolling average baselines). |
| **5. Machine Learning** | Scikit-Learn RandomForest | Scores incoming Kafka stream using 6 tabular features computed from Hive baselines + real-time velocity. |
| **6. Visual Dashboard** | React 18 + Tailwind | Real-time monitoring: Kafka streaming metrics, HDFS lake explorer, interactive HiveQL query workbench, and WebSocket live feed. |

---

## 2. Decision Logic & Risk Thresholds (Blueprint Section 6 & 8)

- **Hybrid Scoring**: Combines rule heuristics (40%) with trained Random Forest ML probability (60%).
- **Calibrated Thresholds (Stored in `settings`)**:
  - `0.00 – 0.39`: **APPROVED** (`SAFE` — green success screen)
  - `0.40 – 0.74`: **REVIEW** (`REVIEW` — OTP / biometric challenge + analyst alert)
  - `0.75 – 1.00`: **BLOCKED** (`BLOCK` — red stop screen + high-severity alert)
- **6 Tabular Features (`FEATURES`)**:
  1. `amount`: Payment value in rupees.
  2. `ratio`: Transaction amount divided by user's approved baseline average.
  3. `velocity`: Number of transactions in the preceding hour.
  4. `new_payee`: First time paying this recipient.
  5. `new_device`: Transaction originating from an unrecognized device fingerprint.
  6. `night`: Off-hours payment (between 23:00 and 05:00).
- **Explainable Attributions**:
  - `+0.35 Amount 9x above average`
  - `+0.25 New device, new city`
  - `+0.20 3 attempts in 4 minutes`
  - `+0.14 Payee never paid before`

---

## 3. Screen Specifications (Blueprint Section 4 & 9)

| Screen | Blueprint Design & Implemented Routes |
|---|---|
| **4.1 Login / Register** (`/login`) | Split card layout: Brand promise on left with security cues; minimal sign-in on right with password toggle and 1-click test credentials for customer, analyst, and admin. |
| **4.2 Pay Now (Customer)** (`/pay`) | Clean payment experience with payee input, currency prefix (`Rs`), method selector (UPI, Card, Wallet), live risk hint, and the three possible result states: **Approved**, **Review (OTP challenge)**, and **Blocked (with dispute option)**. |
| **4.3 Live Dashboard (Analyst)** (`/dashboard`) | KPIs on top (`Transactions 7d`, `Fraud blocked`, `Avg risk`, `Open alerts`), live feed on right connected to `WebSocket /ws/alerts`, and review queue on left. |
| **4.4 Full Analyst Console** (`/console`) | Advanced view with 7-day volume chart (Recharts), case inspector with risk meter bar, explainable reasons list, 1-click decision buttons with confirmation modal, and an **8-second undo toast**. |
| **Keyboard Shortcuts** | In queue: `J` / `K` to navigate cases, `A` to Approve, `B` to Block, `E` to Escalate. |

---

## 4. API Contract & Database Tables (Blueprint Section 6 & 10)

### 7 Relational Tables (`models.py`)
1. `users`: ID, unique email, hashed password (bcrypt), role (`customer`, `analyst`, `admin`).
2. `devices`: Fingerprint detection, user tracking, trusted status.
3. `transactions`: Customer payments, amounts, currency, method, device, city, risk score, status, JSON reasons.
4. `alerts`: Analyst work queue, severity (`HIGH`, `MEDIUM`, `LOW`), state (`open`, `approved`, `blocked`, `escalated`).
5. `decisions`: Analyst human feedback decisions and notes for continuous ML retraining.
6. `audit_log`: Tamper-evident operational audit trail.
7. `settings`: Dynamic threshold and policy configuration.

### REST & WebSocket Endpoints
- `POST /api/v1/auth/register` & `POST /api/v1/auth/login` (JWT token auth)
- `POST /api/v1/payments` (Scored in < 300 ms; broadcasts to WebSocket)
- `GET /api/v1/payments/mine` (Last 50 payments for customer)
- `GET /api/v1/stats` (7-day transaction and blocked volume)
- `GET /api/v1/alerts` (Open alerts sorted by risk score)
- `POST /api/v1/alerts/{id}/decision` (Approve / Block / Escalate)
- `WS /ws/alerts` (Real-time live feed subscription)

---

## 5. Machine Learning Pipeline (`ml/train.py` - Section 8)

The model is trained on payment fraud distributions using `RandomForestClassifier`:
```bash
cd backend
.venv\Scripts\activate
python ml/train.py
```
- **Performance**: Accuracy 99.8%, Recall 98.9%, Precision 98.9%, **PR-AUC 0.9999**.
- Model weights saved to: `backend/ml/model.joblib`.
- Continuous learning: Retrain monthly using analyst decisions from the `decisions` table as fresh labels.

---

## 6. How to Run

### Quick Start (Windows)
Double-click:
```cmd
start.bat
```
Or run in PowerShell:
```powershell
.\start.ps1
```

### Manual Execution

#### 1. Backend Server:
```bash
cd backend
.venv\Scripts\activate
python run_server.py
```
- API live at: `http://localhost:8000`
- Interactive OpenAPI Swagger docs at: `http://localhost:8000/docs`

#### 2. Frontend Development Server:
```bash
cd frontend
npm run dev
```
- App live at: `http://localhost:5173`

#### 3. Docker Compose (One-command production stack):
```bash
docker compose up --build
```
Spins up PostgreSQL 16 (`db`), FastAPI API (`api`), and React Frontend (`web`).

---

## 7. Demo Script for Examiners & Viewers (Section 11)

1. Open two browser windows side by side:
   - Window 1: Customer Portal (`http://localhost:5173/login` -> Sign in as Priya Sharma -> `/pay`).
   - Window 2: Analyst Console (`http://localhost:5173/login` -> Sign in as Analyst -> `/dashboard`).
2. **Safe Transaction Demo**:
   - In Customer Portal, click the **"Safe: Rs 500"** preset to `priya@okbank` and submit.
   - Result: Instantly **APPROVED** in green; immediately pops up green in the Analyst live feed!
3. **Fraud Anomaly Demo**:
   - In Customer Portal, click the **"Blocked: Rs 48,000"** preset to an unknown overseas payee.
   - Result: Scored in real-time -> **BLOCKED** in red (`Risk > 75%`) with explainable signals.
   - Instantly appears in the Analyst Review Queue at the top with reason breakdown (`Amount 35x above average`, `Payment from new device`, `Large amount to new payee`).
4. **Analyst Action Demo**:
   - Click **"Block"** or **"Approve"** on the alert in the analyst view.
   - The queue updates instantly, the KPI count increments, and a tamper-evident audit record is committed to the `decisions` table.

---

## 8. Verification & Test Suite (`test_suite.py`)

Run the automated end-to-end verification suite:
```bash
cd backend
.venv\Scripts\activate
python test_suite.py
```
**Output**:
```
==================================================================
   SMARTPAY GUARD E2E VERIFICATION (BLUEPRINT PAGES 6 - 11)
==================================================================
[PASS] 1. Auth Login: Analyst token issued (role=analyst)
[PASS] 2. Low-Risk Scoring: Score=0.194 -> APPROVED
[PASS] 3. High-Risk Scoring: Score=0.92 -> BLOCKED (Explainable Attributions verified)
[PASS] 4. Customer Payments: 17 transactions retrieved
[PASS] 5. Analyst Work Queue: 5 alerts retrieved
[PASS] 6. Analyst Decision Recorded: Alert marked as 'blocked'
[PASS] 7. Database 'decisions' Record Created for ML Retraining Loop
[PASS] 8. Platform Stats: Total Tx=17, Blocked=2, Avg Risk=0.334
[PASS] 9. ML Retraining: Model retrained and saved to ml/model.joblib successfully
==================================================================
 >>> ALL BLUEPRINT SECTIONS 6 - 11 TESTS PASSED WITH ZERO ERRORS! <<<
==================================================================
```

---

## 9. Demo Credentials

| Role | Email | Password | Landing Page |
|---|---|---|---|
| **Customer** | `priya.sharma@example.com` | `Password123!` | `/pay` |
| **Fraud Analyst** | `analyst@smartpay.com` | `Password123!` | `/dashboard` or `/console` |
| **Admin** | `admin@smartpay.com` | `Password123!` | `/dashboard` or `/console` |
