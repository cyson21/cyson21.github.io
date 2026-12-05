import { expect, test } from '@playwright/test';

test('preview robots blocks crawling and sitemap exposes no URLs', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toBe('User-agent: *\nDisallow: /\n');

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  expect(sitemap.headers()['content-type']).toMatch(/^(?:application|text)\/xml/);
  expect(await sitemap.text()).not.toContain('<loc>');
});

test('custom 404 renders useful content and remains noindex', async ({ page }) => {
  const response = await page.goto('/missing-release-check/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('요청한 페이지를 찾을 수 없습니다');
  const main = page.locator('main');
  await expect(main.getByRole('link', { name: '개인 프로젝트' })).toHaveAttribute('href', '/projects/');
  await expect(main.getByRole('link', { name: '경력·이력서' })).toHaveAttribute('href', '/experience/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
  await expect(page.getByRole('link', { name: 'cyson21@gmail.com' })).toHaveCount(0);
});

test('experience page links to a valid two-page resume PDF', async ({ page, request }) => {
  await page.goto('/experience/');
  await expect(page.locator('.site-chrome-footer').getByRole('link', { name: '이력서 PDF 다운로드', exact: true })).toHaveAttribute('href', '/downloads/resume.pdf');
  const response = await request.get('/downloads/resume.pdf');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toContain('application/pdf');
  const bytes = await response.body();
  expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  const pdfSource = bytes.toString('latin1');
  expect(pdfSource.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  expect(pdfSource).toContain('/StructTreeRoot');
  expect(pdfSource).toContain('/Lang (ko)');
  expect(pdfSource.match(/\/Subtype\s*\/Link\b/g)?.length ?? 0).toBe(1);
  expect(pdfSource).not.toContain('career-description.pdf');
  expect(pdfSource).toContain('%%EOF');
});

test('print resume exposes exactly two ready sheets and stays noindex', async ({ page }) => {
  const response = await page.goto('/resume/print/', { waitUntil: 'networkidle' });
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator('main > .sheet')).toHaveCount(2);
  await expect(page.locator('main > .sheet').first()).toHaveAttribute('aria-label', '이력서 1페이지');
  await expect(page.locator('main > .sheet').last()).toHaveAttribute('aria-label', '이력서 2페이지');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
  await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: '포트폴리오', exact: true })).toHaveAttribute('href', 'https://cyson21.github.io/portfolio/');
});

test('first resume sheet presents core skills and sustained professional responsibilities', async ({ page }) => {
  await page.goto('/resume/print/');
  const first = page.locator('main > .sheet').first();
  await expect(first.getByRole('list').first()).toContainText('Java');
  await expect(first.locator('.company')).toContainText('이엠캐스트');
  await expect(first.locator('.topic')).toHaveCount(4);
  await expect(first.locator('[data-work-case]')).toHaveCount(0);
  await expect(first).not.toContainText('복합 식별자');
  await expect(first).not.toContainText('중복 실행');
  await expect(first.locator('.personal')).toHaveCount(0);
  await expect(page.locator('main .personal')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('StockRush');
  await expect(page.locator('main')).not.toContainText('Enterprise Policy RAG');
});

test('career description covers both companies without incident case narratives', async ({ page }) => {
  await page.goto('/resume/career/');
  const sheets = page.locator('main > .sheet');
  await expect(sheets).toHaveCount(2);
  await expect(sheets.first()).toContainText('이엠캐스트');
  await expect(sheets.last()).toContainText('화이트스캔');
  await expect(page.locator('[data-career-area]')).toHaveCount(3);
  await expect(page.locator('[data-career-project]')).toHaveCount(4);
  await expect(page.locator('[data-career-case]')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('복합 식별자');
  await expect(page.locator('main')).not.toContainText('중복 실행');
});
