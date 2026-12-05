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

test('five professional cases support list–detail–list navigation and retain their legacy evidence anchors', async ({ page }) => {
  const cases = [
    { slug: 'order-payment', anchor: 'work-purchase' },
    { slug: 'batch-operations', anchor: 'work-batch' },
    { slug: 'message-delivery', anchor: 'work-messaging' },
    { slug: 'elasticsearch-write', sections: ['문제', '확인한 결과'] },
    { slug: 'deployment-rollback', sections: ['내가 한 일', '확인한 결과'] },
  ];
  await page.goto('/');
  await page.getByRole('link', { name: '전체 실무 사례 보기' }).click();
  for (const [index, { slug, anchor, sections }] of cases.entries()) {
    await expect(page).toHaveURL(/\/work\/$/);
    const cards = page.locator('.editorial-case-tile');
    await expect(cards).toHaveCount(5);
    const title = await cards.nth(index).getByRole('heading').innerText();
    await expect(cards.nth(index)).toHaveAttribute('href', '/field-notes/' + slug + '/');
    await cards.nth(index).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('.editorial-note-copy h2')).toHaveText(sections ?? ['문제', '내가 한 일', '확인한 결과']);
    await expect(page.locator('.editorial-flow')).toBeVisible();
    const evidence = page.getByRole('link', { name: '공개 사례의 근거와 확인 범위' });
    if (anchor) {
      await expect(evidence).toHaveAttribute('href', '/portfolio/cases.html#' + anchor);
      await evidence.click();
      await expect(page.locator('#' + anchor)).toBeVisible();
      await page.goBack();
    } else {
      await expect(evidence).toHaveCount(0);
    }
    await page.getByRole('link', { name: '실무 사례 목록', exact: true }).click();
  }
  for (const [slug, anchor] of [['settings-state', 'work-policy'], ['group-records', 'work-identity']]) {
    const response = await page.goto('/field-notes/' + slug + '/');
    expect(response?.ok()).toBeTruthy();
    const evidence = page.getByRole('link', { name: '공개 사례의 근거와 확인 범위' });
    await expect(evidence).toHaveAttribute('href', '/portfolio/cases.html#' + anchor);
    await evidence.click();
    await expect(page.locator('#' + anchor)).toBeVisible();
  }
});
