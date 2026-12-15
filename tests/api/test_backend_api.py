import os
import time
import pytest
import requests

API_BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:4000").rstrip("/")
TINY_PNG_B64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII="
)


def _unique_mobile(prefix: str) -> str:
    return f"{prefix}{int(time.time() * 1000) % 1000000:06d}"


@pytest.fixture(scope="module")
def farmer_session():
    mobile = _unique_mobile("9710")
    res = requests.post(
        f"{API_BASE_URL}/api/auth/signup",
        json={
            "name": "CI Test Farmer",
            "mobile": mobile,
            "password": "farmerPassword123",
            "address": "Erode, Tamil Nadu",
            "role": "farmer",
            "language": "en",
        },
        timeout=10,
    )
    assert res.status_code == 201, res.text
    body = res.json()
    return {"user": body["user"], "token": body["token"], "mobile": mobile}


@pytest.fixture(scope="module")
def dealer_session():
    mobile = _unique_mobile("9720")
    res = requests.post(
        f"{API_BASE_URL}/api/auth/signup",
        json={
            "name": "CI Test Dealer",
            "mobile": mobile,
            "password": "dealerPassword123",
            "address": "Chennai, Tamil Nadu",
            "role": "dealer",
            "language": "en",
        },
        timeout=10,
    )
    assert res.status_code == 201, res.text
    body = res.json()
    return {"user": body["user"], "token": body["token"], "mobile": mobile}


def _auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health_endpoint():
    res = requests.get(f"{API_BASE_URL}/health", timeout=10)
    assert res.status_code == 200
    data = res.json()
    assert data["ok"] is True
    assert data["database"] == "mysql"


def test_admin_self_signup_blocked():
    res = requests.post(
        f"{API_BASE_URL}/api/auth/signup",
        json={
            "name": "Blocked Admin",
            "mobile": _unique_mobile("9799"),
            "password": "adminPassword123",
            "role": "admin",
        },
        timeout=10,
    )
    assert res.status_code == 403


@pytest.mark.parametrize(
    "payload",
    [
        {"name": "", "mobile": "9990001111", "password": "password123", "role": "farmer"},
        {"name": "NoMobile", "mobile": "", "password": "password123", "role": "farmer"},
        {"name": "ShortPass", "mobile": "9990002222", "password": "123", "role": "farmer"},
    ],
)
def test_signup_validation_rejects_invalid_inputs(payload):
    res = requests.post(f"{API_BASE_URL}/api/auth/signup", json=payload, timeout=10)
    assert res.status_code == 400


def test_duplicate_mobile_signup_returns_409(farmer_session):
    res = requests.post(
        f"{API_BASE_URL}/api/auth/signup",
        json={
            "name": "Duplicate Farmer",
            "mobile": farmer_session["mobile"],
            "password": "farmerPassword123",
            "role": "farmer",
        },
        timeout=10,
    )
    assert res.status_code == 409


def test_login_success_and_wrong_password_and_role_mismatch(farmer_session):
    ok = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={
            "mobile": farmer_session["mobile"],
            "password": "farmerPassword123",
            "role": "farmer",
        },
        timeout=10,
    )
    assert ok.status_code == 200
    assert ok.json().get("token")

    bad_pw = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={
            "mobile": farmer_session["mobile"],
            "password": "wrongPassword",
            "role": "farmer",
        },
        timeout=10,
    )
    assert bad_pw.status_code == 401

    wrong_role = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={
            "mobile": farmer_session["mobile"],
            "password": "farmerPassword123",
            "role": "dealer",
        },
        timeout=10,
    )
    assert wrong_role.status_code == 403


def test_auth_me_requires_valid_jwt(farmer_session):
    no_tok = requests.get(f"{API_BASE_URL}/api/auth/me", timeout=10)
    assert no_tok.status_code == 401

    bad_tok = requests.get(
        f"{API_BASE_URL}/api/auth/me",
        headers=_auth_headers("invalid.jwt.token"),
        timeout=10,
    )
    assert bad_tok.status_code == 401

    ok = requests.get(
        f"{API_BASE_URL}/api/auth/me",
        headers=_auth_headers(farmer_session["token"]),
        timeout=10,
    )
    assert ok.status_code == 200
    assert ok.json()["user"]["id"] == farmer_session["user"]["id"]


def test_otp_send_and_verify_flow(farmer_session):
    send_res = requests.post(
        f"{API_BASE_URL}/api/auth/send-otp",
        json={"mobile": farmer_session["mobile"]},
        timeout=10,
    )
    assert send_res.status_code == 200
    otp = send_res.json().get("demoOtp")
    assert otp and len(otp) == 6

    bad_verify = requests.post(
        f"{API_BASE_URL}/api/auth/verify-otp",
        json={"mobile": farmer_session["mobile"], "code": "000000", "role": "farmer"},
        timeout=10,
    )
    assert bad_verify.status_code == 400

    ok_verify = requests.post(
        f"{API_BASE_URL}/api/auth/verify-otp",
        json={"mobile": farmer_session["mobile"], "code": otp, "role": "farmer"},
        timeout=10,
    )
    assert ok_verify.status_code == 200
    assert ok_verify.json()["verified"] is True
    assert ok_verify.json().get("token")


def test_profile_update_and_image_upload(farmer_session):
    no_auth = requests.post(
        f"{API_BASE_URL}/api/upload",
        json={"base64": TINY_PNG_B64, "mimeType": "image/png"},
        timeout=10,
    )
    assert no_auth.status_code == 401

    up = requests.post(
        f"{API_BASE_URL}/api/upload",
        headers=_auth_headers(farmer_session["token"]),
        json={"base64": f"data:image/png;base64,{TINY_PNG_B64}", "mimeType": "image/png"},
        timeout=10,
    )
    assert up.status_code == 201
    img_url = up.json()["url"]
    assert "/uploads/" in img_url

    prof = requests.put(
        f"{API_BASE_URL}/api/auth/profile",
        headers=_auth_headers(farmer_session["token"]),
        json={
            "name": "CI Updated Farmer",
            "farmLocation": "Thanjavur, Tamil Nadu",
            "profilePhoto": img_url,
            "mainCrops": ["Rice", "Wheat"],
            "language": "ta",
        },
        timeout=10,
    )
    assert prof.status_code == 200
    assert prof.json()["user"]["farmLocation"] == "Thanjavur, Tamil Nadu"
    assert "Rice" in prof.json()["user"]["mainCrops"]


def test_crop_and_bid_full_lifecycle(farmer_session, dealer_session):
    # Dealer cannot create a crop
    forbidden_crop = requests.post(
        f"{API_BASE_URL}/api/crops",
        headers=_auth_headers(dealer_session["token"]),
        json={
            "name": "Unauthorized Crop",
            "category": "Grain",
            "quantity": 100,
            "unit": "kg",
            "minPrice": 1000,
            "estimatedPrice": 1500,
        },
        timeout=10,
    )
    assert forbidden_crop.status_code == 403

    # Farmer creates a crop
    created = requests.post(
        f"{API_BASE_URL}/api/crops",
        headers=_auth_headers(farmer_session["token"]),
        json={
            "name": "CI Basmati Rice",
            "category": "Grain",
            "quantity": 300,
            "unit": "kg",
            "images": [],
            "qualityGrade": "A+",
            "qualityScore": 95,
            "minPrice": 15000,
            "estimatedPrice": 18000,
            "location": "Thanjavur, Tamil Nadu",
        },
        timeout=10,
    )
    assert created.status_code == 201
    crop_id = created.json()["crop"]["id"]

    # Farmer edits minPrice and pauses/reopens
    patched = requests.patch(
        f"{API_BASE_URL}/api/crops/{crop_id}",
        headers=_auth_headers(farmer_session["token"]),
        json={"minPrice": 16000, "status": "draft"},
        timeout=10,
    )
    assert patched.status_code == 200
    assert patched.json()["crop"]["minPrice"] == 16000
    assert patched.json()["crop"]["status"] == "draft"

    # Dealer cannot bid on paused (draft) crop
    closed_bid = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids",
        headers=_auth_headers(dealer_session["token"]),
        json={"amount": 17000, "pickupDate": "2026-12-25"},
        timeout=10,
    )
    assert closed_bid.status_code == 400

    # Farmer reopens listing
    reopened = requests.patch(
        f"{API_BASE_URL}/api/crops/{crop_id}",
        headers=_auth_headers(farmer_session["token"]),
        json={"status": "live"},
        timeout=10,
    )
    assert reopened.status_code == 200
    assert reopened.json()["crop"]["status"] == "live"

    # Bid below minimum fails
    low_bid = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids",
        headers=_auth_headers(dealer_session["token"]),
        json={"amount": 10000, "pickupDate": "2026-12-25"},
        timeout=10,
    )
    assert low_bid.status_code == 400

    # Dealer places valid bid
    bid_res = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids",
        headers=_auth_headers(dealer_session["token"]),
        json={"amount": 17000, "pickupDate": "2026-12-25"},
        timeout=10,
    )
    assert bid_res.status_code == 201
    bid_id = bid_res.json()["bid"]["id"]

    # Dealer updates bid
    upd_bid = requests.put(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids/{bid_id}",
        headers=_auth_headers(dealer_session["token"]),
        json={"amount": 17800, "pickupDate": "2026-12-26"},
        timeout=10,
    )
    assert upd_bid.status_code == 200
    assert upd_bid.json()["bid"]["amount"] == 17800

    # Dealer withdraws bid, then places another and farmer accepts it
    del_bid = requests.delete(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids/{bid_id}",
        headers=_auth_headers(dealer_session["token"]),
        timeout=10,
    )
    assert del_bid.status_code == 200

    bid_res2 = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids",
        headers=_auth_headers(dealer_session["token"]),
        json={"amount": 18200, "pickupDate": "2026-12-27"},
        timeout=10,
    )
    assert bid_res2.status_code == 201
    bid2_id = bid_res2.json()["bid"]["id"]

    # Dealer cannot accept own bid
    dealer_accept = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids/{bid2_id}/accept",
        headers=_auth_headers(dealer_session["token"]),
        timeout=10,
    )
    assert dealer_accept.status_code == 403

    # Farmer accepts bid
    accept_res = requests.post(
        f"{API_BASE_URL}/api/crops/{crop_id}/bids/{bid2_id}/accept",
        headers=_auth_headers(farmer_session["token"]),
        timeout=10,
    )
    assert accept_res.status_code == 200
    assert accept_res.json()["accepted"] is True


def test_notifications_analytics_market_insights_and_reviews(farmer_session, dealer_session):
    notif_res = requests.get(
        f"{API_BASE_URL}/api/notifications",
        headers=_auth_headers(farmer_session["token"]),
        timeout=10,
    )
    assert notif_res.status_code == 200
    assert isinstance(notif_res.json()["notifications"], list)

    mark_res = requests.post(
        f"{API_BASE_URL}/api/notifications/read-all",
        headers=_auth_headers(farmer_session["token"]),
        json={},
        timeout=10,
    )
    assert mark_res.status_code == 200

    analytics_res = requests.get(
        f"{API_BASE_URL}/api/analytics?role=farmer",
        headers=_auth_headers(farmer_session["token"]),
        timeout=10,
    )
    assert analytics_res.status_code == 200
    assert "summary" in analytics_res.json()

    insights_res = requests.get(f"{API_BASE_URL}/api/market-insights", timeout=10)
    assert insights_res.status_code == 200
    assert "trending" in insights_res.json()

    rev_res = requests.post(
        f"{API_BASE_URL}/api/reviews",
        headers=_auth_headers(farmer_session["token"]),
        json={"targetUserId": dealer_session["user"]["id"], "rating": 5, "comment": "Smooth pickup"},
        timeout=10,
    )
    assert rev_res.status_code == 201

    dealer_ratings = requests.get(
        f"{API_BASE_URL}/api/dealers/{dealer_session['user']['id']}/ratings",
        timeout=10,
    )
    assert dealer_ratings.status_code == 200
    assert len(dealer_ratings.json()["reviews"]) >= 1
