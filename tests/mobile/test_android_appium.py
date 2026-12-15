import os
from pathlib import Path
import sys
from appium import webdriver
from appium.options.android import UiAutomator2Options
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pages import AndroidBasePage

APPIUM_SERVER_URL = os.getenv("APPIUM_SERVER_URL", "http://127.0.0.1:4723")
ANDROID_APK_PATH = os.getenv("ANDROID_APK_PATH", "")
APP_PACKAGE = "com.agribid.app"
APP_ACTIVITY = ".MainActivity"


@pytest.fixture(scope="module")
def driver():
    opts = UiAutomator2Options()
    opts.platform_name = "Android"
    opts.automation_name = "UiAutomator2"
    opts.device_name = os.getenv("ANDROID_DEVICE_NAME", "Android Emulator")
    opts.app_package = APP_PACKAGE
    opts.app_activity = APP_ACTIVITY
    opts.app_wait_activity = "*"
    opts.app_wait_duration = 30000
    opts.auto_grant_permissions = True
    opts.adb_exec_timeout = 60000
    opts.uiautomator2_server_install_timeout = 60000
    opts.uiautomator2_server_launch_timeout = 60000
    opts.disable_window_animation = True
    opts.set_capability("appium:settings[waitForIdleTimeout]", 0)
    use_installed = os.getenv("ANDROID_USE_INSTALLED_APK", "false").lower() == "true"
    if not use_installed and ANDROID_APK_PATH and Path(ANDROID_APK_PATH).exists():
        opts.app = str(Path(ANDROID_APK_PATH).resolve())
        opts.no_reset = False
    else:
        opts.no_reset = True
        opts.force_app_launch = True
        opts.should_terminate_app = True
    opts.new_command_timeout = 120

    drv = webdriver.Remote(APPIUM_SERVER_URL, options=opts)
    yield drv
    drv.quit()


@pytest.fixture(autouse=True)
def save_failure_screenshot(request, driver):
    yield
    rep = getattr(request.node, "rep_call", None)
    if rep and rep.failed:
        shot_dir = Path(os.getenv("REPORT_DIR", "reports")) / "android-screenshots"
        shot_dir.mkdir(parents=True, exist_ok=True)
        try:
            driver.save_screenshot(str(shot_dir / f"{request.node.name}.png"))
        except Exception:
            pass
        try:
            (shot_dir / f"{request.node.name}.xml").write_text(
                driver.page_source, encoding="utf-8"
            )
        except Exception:
            pass


@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    setattr(item, f"rep_{rep.when}", rep)


def test_app_launches_and_reaches_welcome(driver):
    page = AndroidBasePage(driver, timeout=60)
    page.wait_for_text("Sell Crops Directly to Best Dealers")
    page.tap_text("Get Started")
    page.wait_for_text("Upload your crops easily")


def test_onboarding_to_language_and_role_selection(driver):
    page = AndroidBasePage(driver, timeout=20)
    page.tap_text("Skip")
    page.wait_for_text("Select Language")
    page.tap_text("Continue")
    page.wait_for_text("Select Your Role")
    assert page.text_exists("Farmer")
    assert page.text_exists("Dealer")
    assert not page.text_exists("Platform administrator access")


def test_farmer_login_screen_renders(driver):
    page = AndroidBasePage(driver, timeout=20)
    page.tap_text("Farmer")
    page.tap_text("Continue")
    page.wait_for_text("Welcome Back")
    assert page.text_exists("Password")
    assert page.text_exists("OTP")
