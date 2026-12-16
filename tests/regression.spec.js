const {test,expect}=require('@playwright/test');
const home='http://127.0.0.1:8765/';
test.beforeEach(async({page})=>{await page.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===new URL(home).origin?route.continue():route.abort();});await page.setViewportSize({width:390,height:844});});
test('collection navigation and return',async({page})=>{
  await page.goto(home);
  for(const name of ['OFFICIAL CV','tobeylisten','tobeyrun','tobeyspace','tobeyskitchen']){
    const link=page.locator('a[data-collection="'+name+'"]').first();
    await link.scrollIntoViewIfNeeded();const y=await page.evaluate(()=>scrollY);
    await link.click();await expect(page.locator('[data-page-back]')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
    await page.locator('[data-page-back]').click();await expect(page.locator('#home')).toBeAttached();
    await expect.poll(()=>page.evaluate(expectedY=>Math.abs(scrollY-expectedY),y)).toBeLessThan(160);
  }
});
test('artist list, square cards and back',async({page})=>{
  await page.goto(home+'listen.html');await expect(page.locator('.record-item')).toHaveCount(14);
  await page.waitForFunction(()=>document.querySelectorAll('.record-item').length===14);
  const cover=page.locator('.record-cover').first();const box=await cover.boundingBox();expect(Math.abs(box.width-box.height)).toBeLessThan(2);
  await page.locator('[data-artist="0"]').click();await expect(page.locator('#artist-popup')).toBeVisible();await expect(page.locator('#artist-popup .track-name')).toHaveCount(3);
  await page.locator('#artist-back').click();await expect(page.locator('#artist-popup')).not.toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  await page.waitForURL(u=>!u.searchParams.has('artist'));await page.locator('[data-artist="1"]').click();await page.goBack();await expect(page.locator('#artist-popup')).not.toBeVisible();
});
test('direct artist and recipe links',async({page})=>{
  await page.goto(home+'listen.html?artist=13');await expect(page.locator('#artist-popup h2')).toHaveText('YONLAPA');await page.locator('#artist-back').click();await expect(page.locator('#artist-popup')).not.toBeVisible();
  await page.goto(home+'kitchen.html#recipe-2');await expect(page.locator('main h1')).toContainText('Spaghetti');await expect(page.locator('.recipe-entry:visible')).toHaveCount(1);
});
test('race records and studio drafts',async({page})=>{
  await page.goto(home+'running.html');await expect(page.locator('.race-entry')).toHaveCount(9);
  await page.goto(home+'studio/');await expect(page.locator('#records option')).toHaveCount(14);await page.locator('#preview-btn').click();await expect(page.locator('#preview')).toContainText('Mahjong Room');await expect(page.locator('#github')).toHaveAttribute('href',/github\.com/);
});
test('gallery closes without scroll lock',async({page})=>{
  await page.goto(home);await page.locator('#gallery-grid .gallery-item').first().click();await expect(page.locator('#album-view')).toHaveClass(/active/);await page.locator('.album-back').first().click();await expect(page.locator('#album-view')).not.toHaveClass(/active/);await expect.poll(()=>page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
});
test('editorial homepage rhythm, image and responsive geometry',async({page})=>{
  await page.goto(home);
  await expect(page.locator('#home-music-count')).toHaveText('14 artists / 38 tracks');
  const photo=page.locator('.rhythm-run-photo img');
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(()=>photo.evaluate(img=>img.complete&&img.naturalWidth===1450)).toBeTruthy();
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
    const cover=await page.locator('.rhythm-sleeve').boundingBox();
    expect(Math.abs(cover.width-cover.height)).toBeLessThan(2);
    const box=await photo.boundingBox();
    expect(Math.abs(box.width/box.height-(width<=760?4/3:2.05))).toBeLessThan(.05);
  }
  await expect(page.locator('#gallery-grid .gallery-item')).toHaveCount(4);
  await expect(page.locator('#tobeyskitchen .recipe-row')).toHaveCount(7);
  await expect(page.locator('#trail .quiet-details')).toBeAttached();
});