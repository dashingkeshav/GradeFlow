"""
Selenium smoke tests for GradeFlow (Flask serving SPA on http://localhost:5000).

Run from repo root after:
  pip install -r gradeflow/backend/requirements.txt -r gradeflow/tests/requirements.txt
  cd gradeflow/frontend && npm run build
  set DATABASE_PATH to a temp copy if you want isolation.

Then:
  cd gradeflow/backend && python app.py
  python gradeflow/tests/test_gradebook.py
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import requests
from selenium import webdriver
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from webdriver_manager.chrome import ChromeDriverManager

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
STORE_SRC = BACKEND / "data" / "store.json"
ARTIFACTS = Path(__file__).resolve().parent / "artifacts"


def wait_server(url: str, timeout: float = 30.0) -> None:
    start = time.time()
    while time.time() - start < timeout:
        try:
            r = requests.get(url, timeout=1)
            if r.status_code == 200:
                return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError(f"Server not up: {url}")


def main() -> int:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    tmp_store = Path(tempfile.mkdtemp()) / "store.json"
    shutil.copyfile(STORE_SRC, tmp_store)

    env = os.environ.copy()
    env["DATABASE_PATH"] = str(tmp_store)
    env["FLASK_RUN_PORT"] = "5000"
    env.setdefault("SECRET_KEY", "test-secret")
    env.setdefault("JWT_SECRET_KEY", "test-jwt")
    env["FLASK_DEBUG"] = "0"

    proc = subprocess.Popen(
        [sys.executable, str(BACKEND / "app.py")],
        cwd=str(BACKEND),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        wait_server("http://127.0.0.1:5000/api/health")

        options = webdriver.ChromeOptions()
        options.add_argument("--headless=new")
        options.add_argument("--window-size=1400,900")
        options.add_argument("--disable-gpu")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        options.add_argument("--disable-features=TranslateUI")
        service = ChromeService(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=options)
        try:
            driver.set_page_load_timeout(60)
            driver.get("http://127.0.0.1:5000/login")
            wait = WebDriverWait(driver, 60)

            try:
                email = wait.until(EC.presence_of_element_located((By.ID, "login-email")))
            except Exception:
                debug = ARTIFACTS / "debug_login.html"
                debug.write_text(driver.page_source, encoding="utf-8")
                driver.save_screenshot(str(ARTIFACTS / "debug_login.png"))
                raise
            password = driver.find_element(By.ID, "login-password")
            email.clear()
            email.send_keys("teacher@gradeflow.local")
            password.clear()
            password.send_keys("demo123")
            driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()

            wait.until(EC.presence_of_element_located((By.XPATH, "//h1[contains(text(),'Dashboard')]")))

            driver.get("http://127.0.0.1:5000/gradebook")
            wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(text(),'Grade book')]")))

            body = driver.find_element(By.TAG_NAME, "body").text
            assert "Pass" in body or "Fail" in body, "Expected grade status text in grade book"

            driver.save_screenshot(str(ARTIFACTS / "gradebook_done.png"))
            print("OK: login + grade book smoke test; screenshot:", ARTIFACTS / "gradebook_done.png")
            return 0
        finally:
            driver.quit()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    raise SystemExit(main())
