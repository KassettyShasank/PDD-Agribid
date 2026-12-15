from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class AndroidBasePage:
    def __init__(self, driver, timeout: int = 20):
        self.driver = driver
        self.wait = WebDriverWait(driver, timeout)

    def wait_for_text(self, text: str):
        xpath = f'//*[contains(@text, "{text}") or contains(@content-desc, "{text}")]'
        return self.wait.until(EC.presence_of_element_located((AppiumBy.XPATH, xpath)))

    def tap_text(self, text: str):
        el = self.wait_for_text(text)
        el.click()
        return el

    def text_exists(self, text: str) -> bool:
        xpath = f'//*[contains(@text, "{text}") or contains(@content-desc, "{text}")]'
        return len(self.driver.find_elements(AppiumBy.XPATH, xpath)) > 0
