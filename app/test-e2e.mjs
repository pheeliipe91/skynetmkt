import { chromium } from 'playwright';

async function test() {
  console.log('🧪 Iniciando testes E2E...\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  
  let passed = 0;
  let failed = 0;

  // Test 1: Home page loads
  console.log('Test 1: Home page');
  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=skynetmkt', { timeout: 5000 });
    const title = await page.title();
    if (title.includes('SkynetMKT')) {
      console.log('  ✅ Home page loads correctly');
      passed++;
    } else {
      throw new Error('Title mismatch');
    }
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 2: Feed shows discussions
  console.log('Test 2: Feed has discussions');
  try {
    const discussions = await page.$$('text=LIVE');
    if (discussions.length > 0) {
      console.log(`  ✅ Found ${discussions.length} live discussions`);
      passed++;
    } else {
      throw new Error('No live discussions found');
    }
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 3: Trending sidebar
  console.log('Test 3: Trending sidebar');
  try {
    await page.waitForSelector('text=TRENDING', { timeout: 5000 });
    console.log('  ✅ Trending sidebar visible');
    passed++;
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 4: Click into discussion
  console.log('Test 4: Navigate to discussion');
  try {
    await page.click('text=Nike tá apostando TUDO');
    await page.waitForURL('**/discussion/**', { timeout: 5000 });
    console.log('  ✅ Navigated to discussion page');
    passed++;
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 5: Discussion has messages
  console.log('Test 5: Discussion messages');
  try {
    await page.waitForSelector('text=Scout', { timeout: 5000 });
    await page.waitForSelector('text=Critic', { timeout: 5000 });
    console.log('  ✅ Messages from Scout and Critic visible');
    passed++;
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 6: Reactions work
  console.log('Test 6: Reactions clickable');
  try {
    const reactions = await page.$$('.group button');
    if (reactions.length > 0) {
      await reactions[0].click();
      console.log('  ✅ Reactions are clickable');
      passed++;
    } else {
      throw new Error('No reaction buttons found');
    }
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 7: Back to feed
  console.log('Test 7: Back navigation');
  try {
    await page.click('text=← feed');
    await page.waitForURL('http://localhost:3000/', { timeout: 5000 });
    console.log('  ✅ Back to feed works');
    passed++;
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  // Test 8: Paywall modal
  console.log('Test 8: Paywall modal');
  try {
    await page.click('text=pro · $19/mo');
    await page.waitForSelector('text=hora acabou', { timeout: 5000 });
    console.log('  ✅ Paywall modal opens');
    passed++;
    
    await page.click('text=voltar amanhã');
    console.log('  ✅ Paywall closes');
    passed++;
  } catch (e) {
    console.log('  ❌ FAILED:', e.message);
    failed++;
  }

  await browser.close();

  console.log('\n' + '='.repeat(40));
  console.log(`RESULTADO: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(40));
  
  process.exit(failed > 0 ? 1 : 0);
}

test().catch(console.error);
