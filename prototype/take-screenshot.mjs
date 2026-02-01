import { chromium } from 'playwright';

const browser = await chromium.launch({ 
  headless: true,
  args: ['--disable-web-security', '--no-sandbox']
});

const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  ignoreHTTPSErrors: true,
  bypassCSP: true
});

// Limpar cookies e cache
await context.clearCookies();

const page = await context.newPage();

// Desabilitar cache
await page.route('**/*', route => {
  route.continue({ headers: { ...route.request().headers(), 'cache-control': 'no-cache' } });
});

console.log('Navegando para http://localhost:3000...');
await page.goto('http://localhost:3000', { 
  waitUntil: 'networkidle',
  timeout: 30000 
});

console.log('Esperando página carregar...');
await page.waitForTimeout(3000);

// Verificar se é a página certa
const title = await page.title();
console.log('Título da página:', title);

const content = await page.content();
if (content.includes('SKYNET') || content.includes('skynet')) {
  console.log('✓ Página correta detectada!');
} else {
  console.log('⚠ Página pode estar errada. Conteúdo:');
  console.log(content.substring(0, 500));
}

console.log('Tirando screenshot...');
await page.screenshot({ 
  path: 'screenshots/skynet_correct.png',
  fullPage: true 
});

console.log('Screenshot salvo em screenshots/skynet_correct.png');
await browser.close();
