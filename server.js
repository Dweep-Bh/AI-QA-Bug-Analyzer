const express = require('express');
const { chromium } = require('playwright');
const app = express();
const PORT = 3000;
app.get('/inspect-bug', async (req, res) => {
const url = req.query.url;
if (!url) return res.status(400).json({ error: 'Missing url parameter' });
let browser;
const consoleErrors = [];
try {
browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.on('console', msg => {
if (msg.type() === 'error') consoleErrors.push(msg.text());
});
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
const title = await page.title();
const bodyText = await page.evaluate(() =>
document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 2000)
);
res.json({ url, title, consoleErrors, content: bodyText });
} catch (err) {
res.status(500).json({ error: err.message });
} finally {
if (browser) await browser.close();
}
});
app.listen(PORT, () => console.log(`QA Bug Inspector running on
http://localhost:${PORT}`));