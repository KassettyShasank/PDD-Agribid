from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class BasePage:
    def __init__(self, driver, base_url: str, timeout: int = 12):
        self.driver = driver
        self.base_url = base_url.rstrip("/")
        self.wait = WebDriverWait(driver, timeout)

    def open(self, path: str = "/"):
        self.driver.get(f"{self.base_url}{path}")

    def wait_for_text(self, text: str):
        return self.wait.until(
            EC.presence_of_element_located(
                (By.XPATH, f"//*[contains(normalize-space(.), \"{text}\")]")
            )
        )

    def click_button(self, text: str):
        btn = self.wait.until(
            EC.element_to_be_clickable(
                (By.XPATH, f"//button[contains(normalize-space(.), \"{text}\")]")
            )
        )
        btn.click()
        return btn


class RoleSelectionPage(BasePage):
    def select_role(self, role_label: str):
        self.click_button(role_label)
        self.click_button("Continue")


class SignupPage(BasePage):
    def register(self, name: str, mobile: str, password: str, address: str):
        inputs = self.wait.until(EC.presence_of_all_elements_located((By.TAG_NAME, "input")))
        inputs[0].clear()
        inputs[0].send_keys(name)
        inputs[1].clear()
        inputs[1].send_keys(mobile)
        inputs[2].clear()
        inputs[2].send_keys(password)
        inputs[3].clear()
        inputs[3].send_keys(address)
        self.click_button("Create Account")


class LoginPage(BasePage):
    def login_with_password(self, mobile: str, password: str):
        tel = self.wait.until(
            EC.presence_of_element_located((By.CSS_SELECTOR, "input[type='tel']"))
        )
        pw = self.driver.find_element(By.CSS_SELECTOR, "input[type='password']")
        tel.clear()
        tel.send_keys(mobile)
        pw.clear()
        pw.send_keys(password)
        self.driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()
