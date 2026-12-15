import json
import os
from pathlib import Path
import re
import pytest
import requests

REPO_ROOT = Path(__file__).resolve().parents[2]
API_BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:4000").rstrip("/")


def _scan_files() -> list[Path]:
    targets = []
    for folder in ["src", "backend/src", "web/src"]:
        base = REPO_ROOT / folder
        if base.exists():
            for ext in ("*.ts", "*.tsx", "*.js", "*.jsx"):
                targets.extend(base.rglob(ext))
    return targets


@pytest.mark.sast
def test_sast_gitignore_blocks_secrets():
    gitignore = (REPO_ROOT / ".gitignore").read_text(encoding="utf-8")
    for required in [".env", "*.pem", "*.key", "node_modules/", "backend/uploads/*"]:
        assert required in gitignore, f"Missing {required} in .gitignore"


@pytest.mark.sast
def test_sast_no_hardcoded_cloud_secrets_or_private_keys():
    secret_patterns = [
        re.compile(r"AKIA[0-9A-Z]{16}"),
        re.compile(r"ghp_[0-9A-Za-z]{20,}"),
        re.compile(r"AIza[0-9A-Za-z\-_]{30,}"),
        re.compile(r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    ]
    findings = []
    for file_path in _scan_files():
        text = file_path.read_text(encoding="utf-8", errors="ignore")
        for pat in secret_patterns:
            if pat.search(text):
                findings.append(f"{file_path.relative_to(REPO_ROOT)} matched {pat.pattern}")

    report_dir = Path(os.getenv("REPORT_DIR", "reports"))
    report_dir.mkdir(parents=True, exist_ok=True)
    (report_dir / "sast-findings.json").write_text(
        json.dumps({"findings": findings, "scanned_files": len(_scan_files())}, indent=2),
        encoding="utf-8",
    )
    assert not findings, f"Hardcoded secret patterns found: {findings}"


@pytest.mark.sast
def test_sast_no_direct_sql_string_interpolation_from_request():
    backend_files = list((REPO_ROOT / "backend" / "src").rglob("*.ts"))
    risky = []
    sql_req_pattern = re.compile(
        r"pool\.query\([^)]*\$\{req\.(body|params|query)\.", re.MULTILINE
    )
    for file_path in backend_files:
        text = file_path.read_text(encoding="utf-8", errors="ignore")
        if sql_req_pattern.search(text):
            risky.append(str(file_path.relative_to(REPO_ROOT)))
    assert not risky, f"Potential SQL interpolation from req in: {risky}"


@pytest.mark.dast
@pytest.mark.parametrize(
    "sqli_mobile",
    ["' OR '1'='1", "admin' --", "9876543210' UNION SELECT 1--"],
)
def test_dast_login_resists_sql_injection(sqli_mobile):
    res = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={"mobile": sqli_mobile, "password": "any", "role": "farmer"},
        timeout=10,
    )
    assert res.status_code in (400, 401, 403, 404)
    assert "token" not in res.json()


@pytest.mark.dast
def test_dast_protected_routes_block_unauthenticated_and_non_admin():
    for method, path in [
        ("GET", "/api/auth/me"),
        ("POST", "/api/upload"),
        ("POST", "/api/crops"),
        ("GET", "/api/notifications"),
        ("GET", "/api/analytics"),
        ("GET", "/api/admin/overview"),
    ]:
        res = requests.request(method, f"{API_BASE_URL}{path}", timeout=10)
        assert res.status_code == 401, f"{method} {path} returned {res.status_code}"

    # Verify alg:none tampered JWT fails
    fake_jwt = "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJ1c2VySWQiOiIxIiwicm9sZSI6ImFkbWluIn0."
    res_fake = requests.get(
        f"{API_BASE_URL}/api/admin/overview",
        headers={"Authorization": f"Bearer {fake_jwt}"},
        timeout=10,
    )
    assert res_fake.status_code == 401
