import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto("http://localhost:3000");
// Exercise a React handler before mutating a server-rendered native range.
await page.getByRole('button', {name:'Switch to Chinese'}).click();
await page.getByRole('button', {name:'切换到英文'}).click();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: ".impeccable/review/desktop.png",
  fullPage: true,
});
const slider = page.getByRole('slider');
await slider.fill('20');
if(await slider.getAttribute('aria-valuetext') !== 'Frame 21 of 21') throw Error('Joint slider failed');
await slider.focus();await page.keyboard.press('Home');
if(await slider.inputValue() !== '0') throw Error('Joint keyboard control failed');
await page.getByRole("tab", { name: "Haptics", exact: true }).click();
if (
  !(await page
    .getByRole("heading", { name: "A quieter way to connect." })
    .isVisible())
)
  throw Error("Module switch failed");
await page.getByRole("button", { name: "Warm white", exact: true }).click();
if (
  (await page
    .getByRole("button", { name: "Warm white", exact: true })
    .getAttribute("aria-pressed")) !== "true"
)
  throw Error("Finish switch failed");
await page.getByText("Can I buy ORBIT today?", { exact: true }).click();
if (!(await page.getByText("Not yet. ORBIT", { exact: false }).isVisible()))
  throw Error("FAQ failed");
await page.getByRole("button", { name: "Switch to Chinese" }).click();
if ((await page.locator("html").getAttribute("lang")) !== "zh-CN")
  throw Error("Language failed");
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => scrollTo(0, 0));
await page.screenshot({
  path: ".impeccable/review/mobile.png",
  fullPage: true,
});
if (
  await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
)
  throw Error("Mobile overflow");
await page.getByRole("button", { name: "切换导航" }).click();
await page
  .getByRole("navigation")
  .getByRole("link", { name: "系统", exact: true })
  .click();
if (
  (await page
    .getByRole("button", { name: "切换导航" })
    .getAttribute("aria-expanded")) !== "false"
)
  throw Error("Mobile menu failed");
await page.getByRole("button", { name: "切换到英文" }).click();
await page.setViewportSize({ width: 1440, height: 1000 });
await page.evaluate(() => scrollTo(0, 0));
await page.screenshot({ path: ".impeccable/review/hero.png" });
if (errors.length) throw Error(errors.join("\n"));
console.log(
  "PASS: desktop/mobile, language, modules, finishes, FAQ, menu; no page errors.",
);
await browser.close();
