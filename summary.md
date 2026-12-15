# AgriBid CI/CD Unified Test Report

**Overall Status:** `PASS` | **Run:** `#10` | **Commit:** `c768e1c` | **Total Tests:** `28/28` (`100.0%`)
**Web URL:** `http://127.0.0.1:4173` | **Generated:** `2026-12-15T18:05:24.768581+00:00`

## Test Domain Results (Latest Run)

| Domain | Passed / Total | Failed | Skipped | Pass Rate |
| --- | --- | --- | --- | --- |
| Appium Mobile | **3/3** | 0 | 0 | 100.0% |
| Selenium Web | **5/5** | 0 | 0 | 100.0% |
| Backend API | **12/12** | 0 | 0 | 100.0% |
| Security (SAST/DAST) | **7/7** | 0 | 0 | 100.0% |
| Load Performance (90 reqs, p95=35.8ms) | **1/1** | 0 | 0 | 100.0% |

## Pipeline Stages

| Stage | Status | Details | Artifact |
| --- | --- | --- | --- |
| Security Review | ✅ PASS | SAST: 3/3 passed; scanned 73 files; findings: 0 | `security-report` |
| Backend Service Tests | ✅ PASS | API 12/12, DAST 4/4, Load 1/1 | `backend-test-results` |
| Build & Deploy Web App | ✅ PASS | URL: http://127.0.0.1:4173 (artifact-preview) | `web-deployment-info` |
| Build Android APK | ✅ PASS | app-debug.apk | `android-apk` |
| Verify Live Web Deployment | ✅ PASS | HTTP 200 at http://127.0.0.1:4173 | `web-verification-report` |
| Android Appium E2E | ✅ PASS | 3/3 passed (0 failed) | `android-appium-results` |
| Web E2E Tests | ✅ PASS | 5/5 passed (0 failed) | `web-e2e-results` |

## Recent Run History

| Run | Commit | Status | Appium | Selenium | API | Security | Load | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #10 | `c768e1c` | PASS | 3/3 | 5/5 | 12/12 | 7/7 | 1/1 | **28/28** |
| #9 | `c2f190c` | FAIL | 0/0 | 0/0 | 8/8 | 7/7 | 5/5 | **20/20** |
