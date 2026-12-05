import { expect, test } from '@playwright/test';

test('home introduces the backend role and highlights only career and professional work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('손찬양');
  await expect(page.locator('.editorial-role')).toHaveText('Java · Spring Boot 백엔드 개발자');
  await expect(page.locator('.hero-statement')).toBeVisible();
  await expect(page.locator('.editorial-home-card h2')).toHaveText(['경력', '대표 작업']);
  await expect(page.locator('main')).not.toContainText('StockRush');
  await expect(page.getByRole('link', { name: '전체 경력 보기' })).toHaveAttribute('href', '/experience/');
  await expect(page.getByRole('link', { name: '전체 실무 사례 보기' })).toHaveAttribute('href', '/work/');
  await expect(page.getByRole('link', { name: '이력서 PDF' })).toHaveAttribute('href', '/downloads/resume.pdf');
  await expect(page.locator('.editorial-home-card').first()).toHaveCSS('background-color', 'rgb(22, 40, 32)');
  await expect(page.locator('.editorial-header')).toHaveCSS('border-bottom-width', '0px');
});

test('current cases are self-contained and legacy anchors lead to the new details', async ({ page }) => {
  const slugs = ['order-payment', 'batch-operations', 'message-delivery', 'elasticsearch-write', 'deployment-rollback'];
  await page.goto('/');
  await page.getByRole('link', { name: '전체 실무 사례 보기' }).click();
  const cards = page.locator('.editorial-case-tile');
  await expect(cards).toHaveCount(slugs.length);
  for (const [index, slug] of slugs.entries()) {
    const card = cards.nth(index);
    const title = await card.getByRole('heading').innerText();
    await expect(card).toHaveAttribute('href', '/field-notes/' + slug + '/');
    await card.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('section[aria-labelledby="note-verification"] p')).not.toBeEmpty();
    await expect(page.locator('main a[href*="/portfolio/cases.html"]')).toHaveCount(0);
    await expect(page.locator('.editorial-note-layout figure')).toBeVisible();
    await page.getByRole('link', { name: '실무 사례 목록', exact: true }).click();
  }

  const anchors = {
    'work-purchase': 'order-payment',
    'work-batch': 'batch-operations',
    'work-messaging': 'message-delivery',
    'work-policy': 'settings-state',
    'work-identity': 'group-records',
  };
  for (const [anchor, slug] of Object.entries(anchors)) {
    await page.goto('/portfolio/#' + anchor);
    await expect(page).toHaveURL(new RegExp('/portfolio/cases\\.html#' + anchor + '$'));
    const archive = page.locator('#' + anchor);
    await expect(archive).toContainText('이전 공개 기록');
    await archive.getByRole('link', { name: '최신 실무 상세 보기' }).click();
    await expect(page).toHaveURL(new RegExp('/field-notes/' + slug + '/$'));
    await expect(page.locator('section[aria-labelledby="note-verification"] p')).not.toBeEmpty();
  }
});
