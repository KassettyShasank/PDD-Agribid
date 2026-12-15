from concurrent.futures import ThreadPoolExecutor, as_completed
import json
import os
from pathlib import Path
import statistics
import time
import requests

API_BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:4000").rstrip("/")


def _probe_endpoint(path: str) -> tuple[int, float]:
    start = time.perf_counter()
    res = requests.get(f"{API_BASE_URL}{path}", timeout=10)
    elapsed_ms = (time.perf_counter() - start) * 1000.0
    return res.status_code, elapsed_ms


def test_concurrent_api_load_and_latency():
    endpoints = ["/health", "/api/crops", "/api/market-insights"]
    total_requests = 90
    concurrency = 15

    latencies: list[float] = []
    failures: list[str] = []

    with ThreadPoolExecutor(max_workers=concurrency) as pool:
        futures = [
            pool.submit(_probe_endpoint, endpoints[i % len(endpoints)])
            for i in range(total_requests)
        ]
        for fut in as_completed(futures):
            try:
                status, ms = fut.result()
                latencies.append(ms)
                if status != 200:
                    failures.append(f"HTTP {status}")
            except Exception as exc:
                failures.append(str(exc))

    latencies.sort()
    p50 = statistics.median(latencies) if latencies else 0.0
    p95 = latencies[min(len(latencies) - 1, int(len(latencies) * 0.95))] if latencies else 0.0
    p99 = latencies[min(len(latencies) - 1, int(len(latencies) * 0.99))] if latencies else 0.0

    report_dir = Path(os.getenv("REPORT_DIR", "reports"))
    report_dir.mkdir(parents=True, exist_ok=True)
    (report_dir / "load-metrics.json").write_text(
        json.dumps(
            {
                "total_requests": total_requests,
                "concurrency": concurrency,
                "failures": len(failures),
                "p50_ms": round(p50, 2),
                "p95_ms": round(p95, 2),
                "p99_ms": round(p99, 2),
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    assert len(failures) == 0, f"Load requests failed: {failures[:5]}"
    assert p95 < 2000.0, f"P95 latency too high: {p95:.1f}ms"
