import os
from pathlib import Path
import sys
import time
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pages import BasePage, LoginPage, RoleSelectionPage, SignupPage

WEB_DEPLOY_URL = os.getenv("WEB_DEPLOY_URL", "http://127.0.0.1:4173").rstrip("/")
HAS_LIVE_API = os.getenv("WEB_E2E_WITH_API", "false").lower() == "true"


@pytest.fixture(scope="module")
def driver():
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1440,900")
    drv = webdriver.Chrome(options=opts)
    yield drv
    drv.quit()


@pytest.fixture(autouse=True)
def capture_failure_screenshot(request, driver):
    yield
    rep = getattr(request.node, "rep_call", None)
    if rep and rep.failed:
        shot_dir = Path(os.getenv("REPORT_DIR", "reports")) / "web-screenshots"
        shot_dir.mkdir(parents=True, exist_ok=True)
        driver.save_screenshot(str(shot_dir / f"{request.node.name}.png"))


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, f"rep_{rep.when}", rep)


def test_welcome_and_onboarding_flow(driver):
    page = BasePage(driver, WEB_DEPLOY_URL)
    page.open("/welcome")
    page.wait_for_text("Sell Crops Directly to Best Dealers")
    page.click_button("Get Started")
    page.wait_for_text("Upload your crops easily")
    page.click_button("Skip")
    page.wait_for_text("Select Language")


def test_language_switcher_updates_ui_text(driver):
    page = BasePage(driver, WEB_DEPLOY_URL)
    page.open("/language")
    page.click_button("தமிழ்")
    page.wait_for_text("மொழியை தேர்வு செய்யவும்")
    page.click_button("हिंदी")
    page.wait_for_text("भाषा चुनें")
    page.click_button("English")
    page.wait_for_text("Select Language")


def test_role_selection_shows_farmer_and_dealer_without_admin(driver):
    page = RoleSelectionPage(driver, WEB_DEPLOY_URL)
    page.open("/role-selection")
    page.wait_for_text("Select Your Role")
    body_text = driver.find_element(By.TAG_NAME, "body").text
    assert "Farmer" in body_text
    assert "Dealer" in body_text
    assert "Platform administrator access" not in body_text


def test_responsive_viewport_mobile_and_desktop(driver):
    page = BasePage(driver, WEB_DEPLOY_URL)
    driver.set_window_size(390, 844)
    page.open("/welcome")
    overflow = driver.execute_script(
        "return document.documentElement.scrollWidth > window.innerWidth + 2;"
    )
    assert overflow is False, "Horizontal overflow detected at 390px mobile viewport"

    driver.set_window_size(1440, 900)
    page.open("/role-selection")
    overflow_desktop = driver.execute_script(
        "return document.documentElement.scrollWidth > window.innerWidth + 2;"
    )
    assert overflow_desktop is False, "Horizontal overflow detected at 1440px desktop viewport"


@pytest.mark.skipif(not HAS_LIVE_API, reason="WEB_E2E_WITH_API is not enabled")
def test_farmer_and_dealer_e2e_against_live_backend(driver):
    unique = str(int(time.time() * 1000))[-6:]
    farmer_mobile = f"9610{unique}"
    dealer_mobile = f"9620{unique}"

    # 1. Farmer signup -> setup -> skip verification -> dashboard -> add crop
    role_page = RoleSelectionPage(driver, WEB_DEPLOY_URL)
    role_page.open("/role-selection")
    role_page.select_role("Farmer")
    role_page.click_button("Sign Up")

    signup = SignupPage(driver, WEB_DEPLOY_URL)
    signup.register("Web E2E Farmer", farmer_mobile, "farmerPass123", "Salem")
    signup.wait_for_text("Complete Your Profile")
    signup.click_button("Continue")
    signup.wait_for_text("Verification")
    signup.click_button("Skip for now")
    signup.wait_for_text("Total Earnings")

    # 2. Logout -> Dealer signup -> marketplace visible
    signup.click_button("Settings")
    signup.click_button("Logout")
    role_page.select_role("Dealer")
    role_page.click_button("Sign Up")
    signup.register("Web E2E Dealer", dealer_mobile, "dealerPass123", "Coimbatore")
    signup.wait_for_text("Available Crops")

    # 3. Verify Dealer login flow works with created account
    signup.click_button("Settings")
    signup.click_button("Logout")
    role_page.select_role("Dealer")
    login = LoginPage(driver, WEB_DEPLOY_URL)
    login.login_with_password(dealer_mobile, "dealerPass123")
    login.wait_for_text("My Placed Bids")
