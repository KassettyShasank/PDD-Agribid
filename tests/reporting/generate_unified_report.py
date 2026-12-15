import argparse
from datetime import datetime, timezone
import html
import json
from pathlib import Path
import xml.etree.ElementTree as ET


def parse_junit_xml(path: Path) -> list[dict]:
    if not path.exists():
        return []
    tree = ET.parse(path)
    root = tree.getroot()
    suites = [root] if root.tag == "testsuite" else root.findall(".//testsuite")

    cases = []
    for suite in suites:
        for tc in suite.findall("testcase"):
            classname = tc.get("classname", "")
            testname = tc.get("name", "")
            name = f"{classname}::{testname}".strip(":")
            time_sec = float(tc.get("time", "0") or 0)
            if tc.find("failure") is not None or tc.find("error") is not None:
                status = "FAILED"
            elif tc.find("skipped") is not None:
                status = "SKIPPED"
            else:
                status = "PASSED"
            cases.append(
                {
                    "classname": classname,
                    "name": name,
                    "status": status,
                    "time_sec": round(time_sec, 3),
                }
            )
    return cases


def summarize_cases(cases: list[dict]) -> dict:
    total = len(cases)
    failed = sum(1 for c in cases if c["status"] == "FAILED")
    skipped = sum(1 for c in cases if c["status"] == "SKIPPED")
    passed = sum(1 for c in cases if c["status"] == "PASSED")
    pass_rate = round((passed / total) * 100.0, 1) if total > 0 else 0.0
    return {
        "total": total,
        "passed": passed,
        "failed": failed,
        "skipped": skipped,
        "pass_rate": pass_rate,
    }


def read_json(path: Path, default=None):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def normalize(raw: str | None) -> str:
    val = (raw or "").strip().lower()
    if val in ("success", "passed", "pass"):
        return "PASS"
    if val in ("failure", "failed", "fail", "cancelled", "timed_out"):
        return "FAIL"
    if val == "skipped":
        return "SKIPPED"
    return "MISSING"


def main():
    parser = argparse.ArgumentParser(
        description="Generate unified AgriBid CI/CD test history report"
    )
    parser.add_argument("--artifacts-dir", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--verify-web-result", default="unknown")
    parser.add_argument("--web-e2e-result", default="unknown")
    parser.add_argument("--history-file", default="")
    parser.add_argument("--run-id", default="local")
    parser.add_argument("--run-number", default="0")
    parser.add_argument("--run-url", default="")
    parser.add_argument("--commit-sha", default="local")
    parser.add_argument("--branch", default="main")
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
    load_metrics = read_json(art_dir / "backend-test-results" / "load-metrics.json", {})
    sast_findings = read_json(art_dir / "security-report" / "sast-findings.json", {})

    # Parse all JUnit XML reports and classify cleanly into the 5 real test domains
    sast_cases = parse_junit_xml(art_dir / "security-report" / "sast-junit.xml")
    be_all_cases = parse_junit_xml(art_dir / "backend-test-results" / "backend-junit.xml")
    appium_cases = parse_junit_xml(art_dir / "android-appium-results" / "android-appium-junit.xml")
    web_cases = parse_junit_xml(art_dir / "web-e2e-results" / "web-e2e-junit.xml")

    api_cases = []
    dast_cases = []
    load_cases = []
    for c in be_all_cases:
        ident = (c["classname"] + " " + c["name"]).lower()
        if "test_security_suite" in ident or "dast" in ident or "sast" in ident:
            dast_cases.append(c)
        elif "test_load_performance" in ident or "load" in ident:
            load_cases.append(c)
        else:
            api_cases.append(c)

    security_cases = sast_cases + dast_cases

    domain_cases = {
        "Appium Mobile": appium_cases,
        "Selenium Web": web_cases,
        "Backend API": api_cases,
        "Security (SAST/DAST)": security_cases,
        "Load Performance": load_cases,
    }
    domain_summaries = {k: summarize_cases(v) for k, v in domain_cases.items()}

    all_cases_flat = []
    for domain_name, cases_list in domain_cases.items():
        for c in cases_list:
            all_cases_flat.append(
                {
                    "domain": domain_name,
                    "name": c["name"],
                    "status": c["status"],
                    "time_sec": c["time_sec"],
                }
            )
    overall_totals = summarize_cases(all_cases_flat)

    stages = [
        {
            "job": "Security Review",
            "status": normalize(sec_status.get("status")),
            "details": f"SAST: {summarize_cases(sast_cases)['passed']}/{len(sast_cases)} passed; scanned {sast_findings.get('scanned_files', 0)} files; findings: {len(sast_findings.get('findings', []))}",
            "artifact": "security-report",
        },
        {
            "job": "Backend Service Tests",
            "status": normalize(be_status.get("status")),
            "details": f"API {domain_summaries['Backend API']['passed']}/{domain_summaries['Backend API']['total']}, DAST {summarize_cases(dast_cases)['passed']}/{len(dast_cases)}, Load {domain_summaries['Load Performance']['passed']}/{domain_summaries['Load Performance']['total']}",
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
            "details": f"{domain_summaries['Appium Mobile']['passed']}/{domain_summaries['Appium Mobile']['total']} passed ({domain_summaries['Appium Mobile']['failed']} failed)",
            "artifact": "android-appium-results",
        },
        {
            "job": "Web E2E Tests",
            "status": normalize(args.web_e2e_result),
            "details": f"{domain_summaries['Selenium Web']['passed']}/{domain_summaries['Selenium Web']['total']} passed ({domain_summaries['Selenium Web']['failed']} failed)",
            "artifact": "web-e2e-results",
        },
    ]

    overall_status = "PASS" if all(s["status"] == "PASS" for s in stages) else "FAIL"
    generated_at = datetime.now(timezone.utc).isoformat()
    short_sha = args.commit_sha[:7] if args.commit_sha else "local"

    # Load & append persistent history
    history = []
    if args.history_file:
        prev = read_json(Path(args.history_file), [])
        if isinstance(prev, list):
            history = prev

    current_entry = {
        "run_id": str(args.run_id),
        "run_number": str(args.run_number),
        "run_url": args.run_url,
        "commit": short_sha,
        "branch": args.branch,
        "timestamp": generated_at,
        "overall_status": overall_status,
        "totals": overall_totals,
        "domains": domain_summaries,
        "load_metrics": load_metrics,
    }
    history = [h for h in history if str(h.get("run_id")) != str(args.run_id)]
    history.append(current_entry)
    history = history[-50:]

    (out_dir / "history.json").write_text(json.dumps(history, indent=2), encoding="utf-8")

    summary_payload = {
        "generated_at": generated_at,
        "run_id": str(args.run_id),
        "run_number": str(args.run_number),
        "run_url": args.run_url,
        "commit": short_sha,
        "branch": args.branch,
        "overall_status": overall_status,
        "deploy_url": web_meta.get("deploy_url", ""),
        "totals": overall_totals,
        "domains": domain_summaries,
        "load_metrics": load_metrics,
        "stages": stages,
        "cases": all_cases_flat,
    }

    (out_dir / "unified-summary.json").write_text(
        json.dumps(summary_payload, indent=2), encoding="utf-8"
    )

    # Markdown report for $GITHUB_STEP_SUMMARY
    md_lines = [
        "# AgriBid CI/CD Unified Test Report",
        "",
        f"**Overall Status:** `{overall_status}` | **Run:** `#{args.run_number}` | **Commit:** `{short_sha}` | **Total Tests:** `{overall_totals['passed']}/{overall_totals['total']}` (`{overall_totals['pass_rate']}%`)",
        f"**Web URL:** `{web_meta.get('deploy_url', 'N/A')}` | **Generated:** `{generated_at}`",
        "",
        "## Test Domain Results (Latest Run)",
        "",
        "| Domain | Passed / Total | Failed | Skipped | Pass Rate |",
        "| --- | --- | --- | --- | --- |",
    ]
    for domain_name, ds in domain_summaries.items():
        extra = ""
        if domain_name == "Load Performance" and load_metrics:
            extra = f" ({load_metrics.get('total_requests', 0)} reqs, p95={load_metrics.get('p95_ms', 0)}ms)"
        md_lines.append(
            f"| {domain_name}{extra} | **{ds['passed']}/{ds['total']}** | {ds['failed']} | {ds['skipped']} | {ds['pass_rate']}% |"
        )

    md_lines.extend(
        [
            "",
            "## Pipeline Stages",
            "",
            "| Stage | Status | Details | Artifact |",
            "| --- | --- | --- | --- |",
        ]
    )
    for s in stages:
        icon = "✅ PASS" if s["status"] == "PASS" else f"❌ {s['status']}"
        md_lines.append(f"| {s['job']} | {icon} | {s['details']} | `{s['artifact']}` |")

    md_lines.extend(
        [
            "",
            "## Recent Run History",
            "",
            "| Run | Commit | Status | Appium | Selenium | API | Security | Load | Total |",
            "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
        ]
    )
    for h in reversed(history[-10:]):
        d = h.get("domains", {})
        t = h.get("totals", {})
        md_lines.append(
            f"| #{h.get('run_number', '?')} | `{h.get('commit', '?')}` | {h.get('overall_status', '?')} "
            f"| {d.get('Appium Mobile', {}).get('passed', 0)}/{d.get('Appium Mobile', {}).get('total', 0)} "
            f"| {d.get('Selenium Web', {}).get('passed', 0)}/{d.get('Selenium Web', {}).get('total', 0)} "
            f"| {d.get('Backend API', {}).get('passed', 0)}/{d.get('Backend API', {}).get('total', 0)} "
            f"| {d.get('Security (SAST/DAST)', {}).get('passed', 0)}/{d.get('Security (SAST/DAST)', {}).get('total', 0)} "
            f"| {d.get('Load Performance', {}).get('passed', 0)}/{d.get('Load Performance', {}).get('total', 0)} "
            f"| **{t.get('passed', 0)}/{t.get('total', 0)}** |"
        )

    md_text = "\n".join(md_lines) + "\n"
    (out_dir / "summary.md").write_text(md_text, encoding="utf-8")

    if args.step_summary:
        with open(args.step_summary, "a", encoding="utf-8") as fp:
            fp.write(md_text)

    # Interactive HTML Report with KPI Cards, Charts, History Table, and Filterable Test Cases
    domain_cards_html = "\n".join(
        f"""
        <div class="kpi">
          <div class="kpi-title">{html.escape(name)}</div>
          <div class="kpi-val">{ds['passed']}/{ds['total']}</div>
          <div class="kpi-sub">{ds['pass_rate']}% passed • {ds['failed']} failed • {ds['skipped']} skipped</div>
        </div>
        """
        for name, ds in domain_summaries.items()
    )

    stage_rows_html = "\n".join(
        f"<tr><td>{html.escape(s['job'])}</td>"
        f"<td class='{'pass' if s['status'] == 'PASS' else 'fail'}'>{html.escape(s['status'])}</td>"
        f"<td>{html.escape(s['details'])}</td>"
        f"<td><code>{html.escape(s['artifact'])}</code></td></tr>"
        for s in stages
    )

    history_row_parts = []
    for h in reversed(history):
        run_num = html.escape(str(h.get("run_number", "?")))
        run_url = h.get("run_url", "")
        run_cell = (
            f'<a href="{html.escape(run_url)}" target="_blank">#{run_num}</a>'
            if run_url
            else f"#{run_num}"
        )
        d = h.get("domains", {})
        t = h.get("totals", {})
        st = str(h.get("overall_status", "?"))
        cls = "pass" if st == "PASS" else "fail"
        ts = html.escape(str(h.get("timestamp", ""))[:19].replace("T", " "))
        history_row_parts.append(
            f"<tr>"
            f"<td>{run_cell}</td>"
            f"<td><code>{html.escape(str(h.get('commit', '?')))}</code></td>"
            f"<td class='{cls}'>{html.escape(st)}</td>"
            f"<td>{d.get('Appium Mobile', {}).get('passed', 0)}/{d.get('Appium Mobile', {}).get('total', 0)}</td>"
            f"<td>{d.get('Selenium Web', {}).get('passed', 0)}/{d.get('Selenium Web', {}).get('total', 0)}</td>"
            f"<td>{d.get('Backend API', {}).get('passed', 0)}/{d.get('Backend API', {}).get('total', 0)}</td>"
            f"<td>{d.get('Security (SAST/DAST)', {}).get('passed', 0)}/{d.get('Security (SAST/DAST)', {}).get('total', 0)}</td>"
            f"<td>{d.get('Load Performance', {}).get('passed', 0)}/{d.get('Load Performance', {}).get('total', 0)}</td>"
            f"<td><strong>{t.get('passed', 0)}/{t.get('total', 0)}</strong> ({t.get('pass_rate', 0)}%)</td>"
            f"<td>{ts} UTC</td>"
            f"</tr>"
        )
    history_rows_html = "\n".join(history_row_parts)

    cases_json = json.dumps(all_cases_flat).replace("</", "<\\/")
    history_labels_json = json.dumps([f"#{h.get('run_number', '?')}" for h in history])
    history_rates_json = json.dumps([h.get("totals", {}).get("pass_rate", 0) for h in history])
    history_passed_json = json.dumps([h.get("totals", {}).get("passed", 0) for h in history])
    domain_labels_json = json.dumps(list(domain_summaries.keys()))
    domain_passed_json = json.dumps([ds["passed"] for ds in domain_summaries.values()])
    domain_failed_json = json.dumps([ds["failed"] for ds in domain_summaries.values()])
    domain_skipped_json = json.dumps([ds["skipped"] for ds in domain_summaries.values()])

    load_note = ""
    if load_metrics:
        load_note = (
            f"<p class='meta'>Load Probe Metrics: <strong>{load_metrics.get('total_requests', 0)}</strong> requests "
            f"(concurrency {load_metrics.get('concurrency', 0)}) • "
            f"P50: <strong>{load_metrics.get('p50_ms', 0)}ms</strong> • "
            f"P95: <strong>{load_metrics.get('p95_ms', 0)}ms</strong> • "
            f"P99: <strong>{load_metrics.get('p99_ms', 0)}ms</strong> • "
            f"Failures: <strong>{load_metrics.get('failures', 0)}</strong></p>"
        )

    html_doc = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AgriBid CI/CD Test History &amp; Report</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
  <style>
    body {{ font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 1.5rem; background: #f8fafc; color: #0f172a; }}
    .wrap {{ max-width: 1200px; margin: 0 auto; }}
    .card {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 1.25rem 1.5rem; margin-bottom: 1.25rem; box-shadow: 0 1px 2px rgba(15,23,42,.04); }}
    .header {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }}
    .badge {{ display: inline-block; padding: .35rem .8rem; border-radius: 999px; font-weight: 700; font-size: .85rem; }}
    .badge.pass {{ background: #dcfce7; color: #166534; }}
    .badge.fail {{ background: #fee2e2; color: #991b1b; }}
    .meta {{ color: #475569; font-size: .9rem; margin: .4rem 0 0; }}
    .downloads a {{ display: inline-block; margin-right: .5rem; margin-top: .5rem; padding: .45rem .85rem; border-radius: 8px; background: #16a34a; color: #fff; text-decoration: none; font-size: .85rem; font-weight: 600; }}
    .downloads a.sec {{ background: #2563eb; }}
    .kpis {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }}
    .kpi {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 1rem 1.2rem; }}
    .kpi-title {{ color: #475569; font-size: .8rem; font-weight: 600; text-transform: uppercase; letter-spacing: .03em; }}
    .kpi-val {{ font-size: 1.85rem; font-weight: 800; color: #0f172a; margin: .25rem 0; }}
    .kpi-sub {{ color: #64748b; font-size: .8rem; }}
    .charts {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 1.25rem; }}
    .table-wrap {{ overflow-x: auto; }}
    table {{ width: 100%; border-collapse: collapse; font-size: .9rem; }}
    th, td {{ text-align: left; padding: .65rem .75rem; border-bottom: 1px solid #e2e8f0; }}
    th {{ background: #f8fafc; color: #334155; font-weight: 700; }}
    .pass {{ color: #16a34a; font-weight: 700; }}
    .fail {{ color: #dc2626; font-weight: 700; }}
    .skip {{ color: #d97706; font-weight: 700; }}
    .filters {{ display: flex; flex-wrap: wrap; gap: .75rem; margin-bottom: 1rem; }}
    .filters input, .filters select {{ padding: .5rem .75rem; border: 1px solid #cbd5e1; border-radius: 8px; font-size: .9rem; }}
    code {{ background: #f1f5f9; padding: .1rem .35rem; border-radius: 4px; font-size: .82rem; }}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="header">
        <div>
          <h1 style="margin:0;font-size:1.6rem;">AgriBid CI/CD Test Report &amp; History</h1>
          <p class="meta">Run <strong>#{html.escape(str(args.run_number))}</strong> • Commit <code>{html.escape(short_sha)}</code> • Branch <code>{html.escape(args.branch)}</code> • Total: <strong>{overall_totals['passed']}/{overall_totals['total']}</strong> ({overall_totals['pass_rate']}%)</p>
          {load_note}
        </div>
        <span class="badge {'pass' if overall_status == 'PASS' else 'fail'}">{overall_status}</span>
      </div>
      <div class="downloads">
        <a href="AgriBid_Test_Report.xlsx" download>Download Excel Report</a>
        <a href="unified-summary.json" class="sec" download>Download JSON Summary</a>
        <a href="history.json" class="sec" download>Download History JSON</a>
      </div>
    </div>

    <div class="kpis">{domain_cards_html}</div>

    <div class="charts">
      <div class="card">
        <h3 style="margin-top:0;">Latest Run Results by Domain</h3>
        <canvas id="domainChart" height="190"></canvas>
      </div>
      <div class="card">
        <h3 style="margin-top:0;">Run History Pass Rate (%)</h3>
        <canvas id="historyChart" height="190"></canvas>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Pipeline Stage Status</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Stage</th><th>Status</th><th>Details</th><th>Artifact</th></tr></thead>
          <tbody>{stage_rows_html}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Historical Runs ({len(history)} recorded)</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Run</th><th>Commit</th><th>Status</th><th>Appium</th><th>Selenium</th><th>API</th><th>Security</th><th>Load</th><th>Total</th><th>Timestamp</th></tr></thead>
          <tbody>{history_rows_html}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">All Executed Test Cases ({len(all_cases_flat)})</h3>
      <div class="filters">
        <input id="searchBox" type="search" placeholder="Search test case..." style="flex:1;min-width:200px;" />
        <select id="domainFilter">
          <option value="">All Domains</option>
          {''.join(f'<option value="{html.escape(k)}">{html.escape(k)}</option>' for k in domain_summaries.keys())}
        </select>
        <select id="statusFilter">
          <option value="">All Statuses</option>
          <option value="PASSED">PASSED</option>
          <option value="FAILED">FAILED</option>
          <option value="SKIPPED">SKIPPED</option>
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Domain</th><th>Test Case</th><th>Status</th><th>Duration (s)</th></tr></thead>
          <tbody id="casesBody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <script>
    new Chart(document.getElementById('domainChart'), {{
      type: 'bar',
      data: {{
        labels: {domain_labels_json},
        datasets: [
          {{ label: 'Passed', backgroundColor: '#16a34a', data: {domain_passed_json} }},
          {{ label: 'Failed', backgroundColor: '#dc2626', data: {domain_failed_json} }},
          {{ label: 'Skipped', backgroundColor: '#f59e0b', data: {domain_skipped_json} }}
        ]
      }},
      options: {{ responsive: true, scales: {{ x: {{ stacked: true }}, y: {{ stacked: true, beginAtZero: true }} }} }}
    }});

    new Chart(document.getElementById('historyChart'), {{
      type: 'line',
      data: {{
        labels: {history_labels_json},
        datasets: [
          {{ label: 'Pass Rate (%)', borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,0.12)', tension: 0.25, fill: true, data: {history_rates_json}, yAxisID: 'y' }},
          {{ label: 'Passed Tests', borderColor: '#16a34a', tension: 0.25, data: {history_passed_json}, yAxisID: 'y1' }}
        ]
      }},
      options: {{
        responsive: true,
        scales: {{
          y: {{ beginAtZero: true, max: 100, position: 'left' }},
          y1: {{ beginAtZero: true, position: 'right', grid: {{ drawOnChartArea: false }} }}
        }}
      }}
    }});

    const CASES = {cases_json};
    const body = document.getElementById('casesBody');
    const searchBox = document.getElementById('searchBox');
    const domainFilter = document.getElementById('domainFilter');
    const statusFilter = document.getElementById('statusFilter');

    function esc(s) {{
      return String(s).replace(/[&<>"']/g, m => ({{ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }}[m]));
    }}
    function renderCases() {{
      const q = searchBox.value.toLowerCase();
      const dom = domainFilter.value;
      const st = statusFilter.value;
      const filtered = CASES.filter(c =>
        (!dom || c.domain === dom) &&
        (!st || c.status === st) &&
        (!q || c.name.toLowerCase().includes(q) || c.domain.toLowerCase().includes(q))
      );
      body.innerHTML = filtered.map(c => {{
        const cls = c.status === 'PASSED' ? 'pass' : (c.status === 'SKIPPED' ? 'skip' : 'fail');
        return `<tr><td>${{esc(c.domain)}}</td><td><code>${{esc(c.name)}}</code></td><td class="${{cls}}">${{esc(c.status)}}</td><td>${{esc(c.time_sec)}}</td></tr>`;
      }}).join('') || '<tr><td colspan="4" style="text-align:center;color:#64748b;">No matching test cases</td></tr>';
    }}
    searchBox.addEventListener('input', renderCases);
    domainFilter.addEventListener('change', renderCases);
    statusFilter.addEventListener('change', renderCases);
    renderCases();
  </script>
</body>
</html>"""
    (out_dir / "report.html").write_text(html_doc, encoding="utf-8")
    (out_dir / "index.html").write_text(html_doc, encoding="utf-8")

    # Multi-sheet Excel workbook if openpyxl is available
    try:
        from openpyxl import Workbook

        wb = Workbook()
        ws = wb.active
        ws.title = "Domain Totals"
        ws.append(["Domain", "Passed", "Failed", "Skipped", "Total", "Pass Rate (%)"])
        for name, ds in domain_summaries.items():
            ws.append([name, ds["passed"], ds["failed"], ds["skipped"], ds["total"], ds["pass_rate"]])

        ws_stages = wb.create_sheet("Pipeline Summary")
        ws_stages.append(["Job", "Status", "Details", "Artifact"])
        for s in stages:
            ws_stages.append([s["job"], s["status"], s["details"], s["artifact"]])

        ws_hist = wb.create_sheet("History")
        ws_hist.append(["Run #", "Commit", "Status", "Appium", "Selenium", "API", "Security", "Load", "Total", "Timestamp"])
        for h in history:
            d = h.get("domains", {})
            t = h.get("totals", {})
            ws_hist.append([
                f"#{h.get('run_number', '?')}",
                h.get("commit", "?"),
                h.get("overall_status", "?"),
                f"{d.get('Appium Mobile', {}).get('passed', 0)}/{d.get('Appium Mobile', {}).get('total', 0)}",
                f"{d.get('Selenium Web', {}).get('passed', 0)}/{d.get('Selenium Web', {}).get('total', 0)}",
                f"{d.get('Backend API', {}).get('passed', 0)}/{d.get('Backend API', {}).get('total', 0)}",
                f"{d.get('Security (SAST/DAST)', {}).get('passed', 0)}/{d.get('Security (SAST/DAST)', {}).get('total', 0)}",
                f"{d.get('Load Performance', {}).get('passed', 0)}/{d.get('Load Performance', {}).get('total', 0)}",
                f"{t.get('passed', 0)}/{t.get('total', 0)}",
                h.get("timestamp", ""),
            ])

        ws_cases = wb.create_sheet("Test Cases")
        ws_cases.append(["Domain", "Test Case", "Status", "Duration (s)"])
        for c in all_cases_flat:
            ws_cases.append([c["domain"], c["name"], c["status"], c["time_sec"]])

        wb.save(out_dir / "AgriBid_Test_Report.xlsx")
    except ImportError:
        pass

    if overall_status != "PASS":
        raise SystemExit(1)


if __name__ == "__main__":
    main()
