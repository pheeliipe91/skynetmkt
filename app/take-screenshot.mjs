import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 }
});
const page = await context.newPage();

// Home page
console.log('📸 Home...');
await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
await page.screenshot({ path: 'screenshots/home.png', fullPage: true });

// Discussion page
console.log('📸 Discussion...');
await page.goto('http://localhost:3000/discussion/nike-genz-2024', { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
await page.screenshot({ path: 'screenshots/discussion.png', fullPage: true });

console.log('✅ Screenshots saved!');
await browser.close();
