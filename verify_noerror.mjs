import { chromium } from "playwright";

const BASE = "http://localhost:3000";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  
  const errors = [];
  page.on("console", (msg) => {
    const t = msg.type();
    const text = msg.text();
    if (t === "error" || text.includes("non-boolean attribute")) {
      errors.push(text);
      console.log("CONSOLE ERROR:", text);
    }
  });
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.log("PAGE ERROR:", err.message);
  });
  
  await page.goto(`${BASE}/de/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);
  
  console.log("Errors:", errors.length);
  console.log("Page loaded successfully");
  
  const wrappers = page.locator('[data-slider-slide]');
  console.log("wrapper count:", await wrappers.count());
  
  await browser.close();
  if (errors.length > 0) process.exit(1);
})();
