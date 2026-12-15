🌐 **[📊 CLICK HERE TO OPEN COMPLETE INTERACTIVE TEST REPORT & HISTORY ON GITHUB PAGES](https://kassettyshasank.github.io/PDD-Agribid/report.html)**

> One-time setup: in GitHub go to **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `gh-pages` / `(root)`** so the live report link updates automatically after every CI run.

# AgriBid — Smart Agriculture Marketplace

React Native (Expo SDK 58) mobile app, responsive React + Vite web app (`web/`), and Node.js/Express + MySQL 8.0 API (`backend/`) for direct farmer-to-dealer crop bidding (Farmer & Dealer roles).

## Automated Test Suites & Historical Reporting

Every push to `main` runs the 8-job [AgriBid CI/CD Pipeline](.github/workflows/agribid-ci.yml) and publishes real execution counts + run-by-run history (`history.json`, `unified-summary.json`, `report.html`, `AgriBid_Test_Report.xlsx`, `summary.md`) to both the **`unified-ci-report`** artifact and the **`gh-pages`** branch:

- **Backend API (`tests/api/test_backend_api.py`)** — REST API, JWT auth, OTP, image uploads, crop listing controls, bid lifecycle, analytics, reviews (`12` pytest cases)
- **Security SAST & DAST (`tests/security/test_security_suite.py`)** — `.gitignore` & secret scans, SQL interpolation scan, SQLi login probes, JWT tampering & RBAC checks (`7` pytest cases)
- **Load Performance (`tests/load/test_load_performance.py`)** — concurrent HTTP probes measuring P50/P95/P99 latency (`90` requests at concurrency `15`)
- **Android Appium E2E (`tests/mobile/test_android_appium.py`)** — UiAutomator2 POM tests on `com.agribid.app` emulator build (`3` pytest cases)
- **Web Selenium E2E (`tests/web/test_web_e2e.py`)** — headless Chrome POM tests covering desktop (`1440px`), mobile (`390px`), i18n, and live Farmer/Dealer flows (`5` pytest cases)

## Running Locally

### 1. Backend (`backend/`)
```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
cd backend
npm.cmd run dev
```
Verify at `http://localhost:4000/health`.

### 2. Web App (`web/`)
```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
cd web
npm.cmd run dev
```
Open `http://localhost:5173`.

### 3. Mobile App (Expo SDK 58)
```powershell
$env:Path = "C:\Program Files\nodejs;" + $env:Path
npx.cmd expo start -c
```
