import argparse
from datetime import datetime, timezone
import html
import json
from pathlib import Path
import xml.etree.ElementTree as ET


def parse_junit_xml(path: Path) -> dict:
    if not path.exists():
        return {"tests": 0, "passed": 0, "failed": 0, "skipped": 0, "cases": []}
    tree = ET.parse(path)
    root = tree.getroot()
    suites = [root] if root.tag == "testsuite" else root.findall(".//testsuite")

    total = failed = skipped = 0
    cases = []
    for suite in suites:
        for tc in suite.findall("testcase"):
            total += 1
            name = f"{tc.get('classname', '')}::{tc.get('name', '')}".strip(":")
            time_sec = float(tc.get("time", "0") or 0)
            if tc.find("failure") is not None or tc.find("error") is not None:
                failed += 1
                status = "FAILED"
            elif tc.find("skipped") is not None:
                skipped += 1
                status = "SKIPPED"
            else:
                status = "PASSED"
            cases.append({"name": name, "status": status, "time_sec": round(time_sec, 3)})

    passed = max(0, total - failed - skipped)
    return {
        "tests": total,
        "passed": passed,
        "failed": failed,
        "skipped": skipped,
        "cases": cases,
    }


def read_json(path: Path, default=None):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def main():
    parser = argparse.ArgumentParser(description="Generate unified AgriBid CI/CD report")
    parser.add_argument("--artifacts-dir", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--verify-web-result", default="unknown")
    parser.add_argument("--web-e2e-result", default="unknown")
    parser.add_argument("--step-summary", default="")
    args = parser.parse_args()

    art_dir = Path(args.artifacts_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    sec_status = read_json(art_dir / "security-report" / "job-status.json", {})
    be_status = read_json(art_dir / "backend-test-results" / "job-status.json", {})
    web_meta = read_json(art_dir / "web-deployment-info" / "deployment-meta.json", {})
    web_build_status = read_json(art_dir / "web-deployment-info" / "job-status.json", {})
    apk_status = read_json(art_dir / "android-apk" / "job-status.json", {})
    verify_info = read_json(art_dir / "web-verification-report" / "verification-result.json", {})
    appium_status = read_json(art_dir / "android-appium-results" / "job-status.json", {})
    web_e2e_status = read_json(art_dir / "web-e2e-results" / "job-status.json", {})

    be_junit = parse_junit_xml(art_dir / "backend-test-results" / "backend-junit.xml")
    appium_junit = parse_junit_xml(art_dir / "android-appium-results" / "android-appium-junit.xml")
    web_junit = parse_junit_xml(art_dir / "web-e2e-results" / "web-e2e-junit.xml")
    load_metrics = read_json(art_dir / "backend-test-results" / "load-metrics.json", {})
    sast_findings = read_json(art_dir / "security-report" / "sast-findings.json", {})

    def normalize(raw: str | None) -> str:
        val = (raw or "").strip().lower()
        if val in ("success", "passed", "pass"):
            return "PASS"
        if val in ("failure", "failed", "fail", "cancelled", "timed_out"):
            return "FAIL"
        if val == "skipped":
            return "SKIPPED"
        return "MISSING"

    stages = [
        {
            "job": "Security Review",
            "status": normalize(sec_status.get("status")),
            "details": f"Scanned {sast_findings.get('scanned_files', 0)} files; findings: {len(sast_findings.get('findings', []))}",
            "artifact": "security-report",
        },
        {
            "job": "Backend Service Tests",
            "status": normalize(be_status.get("status")),
            "details": f"{be_junit['passed']}/{be_junit['tests']} passed ({be_junit['failed']} failed)",
            "artifact": "backend-test-results",
        },
        {
            "job": "Build & Deploy Web App",
            "status": normalize(web_build_status.get("status")),
            "details": f"URL: {web_meta.get('deploy_url', 'N/A')} ({web_meta.get('deploy_mode', 'unknown')})",
            "artifact": "web-deployment-info",
        },
        {
            "job": "Build Android APK",
            "status": normalize(apk_status.get("status")),
            "details": apk_status.get("apk_name", "app-debug.apk"),
            "artifact": "android-apk",
        },
        {
            "job": "Verify Live Web Deployment",
            "status": normalize(args.verify_web_result),
            "details": f"HTTP {verify_info.get('http_status', 'N/A')} at {verify_info.get('url', web_meta.get('deploy_url', 'N/A'))}",
            "artifact": "web-verification-report",
        },
        {
            "job": "Android Appium E2E",
            "status": normalize(appium_status.get("status")),
            "details": f"{appium_junit['passed']}/{appium_junit['tests']} passed ({appium_junit['failed']} failed)",
            "artifact": "android-appium-results",
        },
        {
            "job": "Web E2E Tests",
            "status": normalize(args.web_e2e_result),
            "details": f"{web_junit['passed']}/{web_junit['tests']} passed ({web_junit['failed']} failed)",
            "artifact": "web-e2e-results",
        },
    ]

    overall_status = "PASS" if all(s["status"] == "PASS" for s in stages) else "FAIL"

    summary_payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "overall_status": overall_status,
        "deploy_url": web_meta.get("deploy_url", ""),
        "stages": stages,
        "totals": {
            "backend_tests": be_junit,
            "android_appium": appium_junit,
            "web_e2e": web_junit,
            "load_metrics": load_metrics,
        },
    }

    (out_dir / "unified-summary.json").write_text(
        json.dumps(summary_payload, indent=2), encoding="utf-8"
    )

    md_lines = [
        "# AgriBid CI/CD Unified Pipeline Report",
        "",
        f"**Overall Status:** `{overall_status}`  ",
        f"**Deployed Web URL:** `{web_meta.get('deploy_url', 'N/A')}`  ",
        f"**Generated:** `{summary_payload['generated_at']}`",
        "",
        "| Stage | Status | Details | Artifact |",
        "| --- | --- | --- | --- |",
    ]
    for s in stages:
        icon = "✅ PASS" if s["status"] == "PASS" else "❌ " + s["status"]
        md_lines.append(f"| {s['job']} | {icon} | {s['details']} | `{s['artifact']}` |")

    md_text = "\n".join(md_lines) + "\n"
    (out_dir / "summary.md").write_text(md_text, encoding="utf-8")

    if args.step_summary:
        with open(args.step_summary, "a", encoding="utf-8") as fp:
            fp.write(md_text)

    # Interactive HTML Dashboard
    rows_html = "\n".join(
        f"<tr><td>{html.escape(s['job'])}</td>"
        f"<td class='{'pass' if s['status'] == 'PASS' else 'fail'}'>{html.escape(s['status'])}</td>"
        f"<td>{html.escape(s['details'])}</td>"
        f"<td><code>{html.escape(s['artifact'])}</code></td></tr>"
        for s in stages
    )
    html_doc = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AgriBid CI/CD Unified Report</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; margin: 2rem; background: #f8fafc; color: #0f172a; }}
    .card {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }}
    table {{ width: 100%; border-collapse: collapse; }}
    th, td {{ text-align: left; padding: 0.75rem; border-bottom: 1px solid #e2e8f0; }}
    .pass {{ color: #16a34a; font-weight: 700; }}
    .fail {{ color: #dc2626; font-weight: 700; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>AgriBid CI/CD Unified Report — <span class="{'pass' if overall_status == 'PASS' else 'fail'}">{overall_status}</span></h1>
    <p>Web URL: <code>{html.escape(web_meta.get('deploy_url', 'N/A'))}</code></p>
  </div>
  <div class="card">
    <canvas id="summaryChart" height="90"></canvas>
  </div>
  <div class="card">
    <table>
      <thead><tr><th>Stage</th><th>Status</th><th>Details</th><th>Artifact</th></tr></thead>
      <tbody>{rows_html}</tbody>
    </table>
  </div>
  <script>
    new Chart(document.getElementById('summaryChart'), {{
      type: 'bar',
      data: {{
        labels: ['Backend API/Sec/Load', 'Android Appium', 'Web E2E'],
        datasets: [
          {{ label: 'Passed', backgroundColor: '#16a34a', data: [{be_junit['passed']}, {appium_junit['passed']}, {web_junit['passed']}] }},
          {{ label: 'Failed', backgroundColor: '#dc2626', data: [{be_junit['failed']}, {appium_junit['failed']}, {web_junit['failed']}] }},
          {{ label: 'Skipped', backgroundColor: '#f59e0b', data: [{be_junit['skipped']}, {appium_junit['skipped']}, {web_junit['skipped']}] }}
        ]
      }}
    }});
  </script>
</body>
</html>"""
    (out_dir / "report.html").write_text(html_doc, encoding="utf-8")

    # Optional Excel workbook if openpyxl is available
    try:
        from openpyxl import Workbook

        wb = Workbook()
        ws = wb.active
        ws.title = "Pipeline Summary"
        ws.append(["Job", "Status", "Details", "Artifact"])
        for s in stages:
            ws.append([s["job"], s["status"], s["details"], s["artifact"]])

        ws_cases = wb.create_sheet("Test Cases")
        ws_cases.append(["Domain", "Test Case", "Status", "Duration (s)"])
        for domain, suite in [("Backend", be_junit), ("Android", appium_junit), ("Web", web_junit)]:
            for case in suite["cases"]:
                ws_cases.append([domain, case["name"], case["status"], case["time_sec"]])

        wb.save(out_dir / "AgriBid_Test_Report.xlsx")
    except ImportError:
        pass

    if overall_status != "PASS":
        raise SystemExit(1)


if __name__ == "__main__":
    main()
