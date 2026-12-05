import { expect, test } from '@playwright/test';

import { isAuditRouteSelected } from './fixtures/canonical';

const testRoutes: Record<string, string[]> = {
  'project filter works and code details keep implementation and tests visible': ['/projects/', '/projects/stockrush/'],
  'Korean interface labels use the text font rather than the code font': ['/projects/', '/projects/stockrush/'],
  'detail pages expose an explicit route back to the portfolio home': ['/projects/stockrush/', '/experience/'],
  'experience page unifies the résumé summary and career evidence': ['/experience/'],
  'print résumé focuses on professional history within two pages': ['/resume/print/'],
  'resume route redirects to the unified experience page': ['/experience/'],
  'home navigation prioritizes career and labels personal projects': ['/'],
  'projects page heading levels do not skip from h1 to h3': ['/projects/'],
  'navigation, document flow, and code evidence remain readable without JavaScript': ['/projects/stockrush/'],
  'mobile project contents precede the article and follow the current section': ['/projects/stockrush/'],
};
test.beforeEach(({}, testInfo) => {
  const dependencies = testRoutes[testInfo.title];
  if (dependencies) test.skip(!dependencies.some(isAuditRouteSelected), 'unaffected route');
  if (testInfo.title.startsWith('print résumé')) {
    test.skip(!isAuditRouteSelected('/resume/print/') || testInfo.project.name === 'mobile', 'print uses one A4 geometry');
  }
});

const routes = [
  '/',
  '/projects/',
  '/projects/stockrush/',
  '/projects/enterprise-policy-rag/',
  '/projects/member-event-consistency/',
  '/projects/ai-gateway/',
  '/projects/cdc-data-platform/',
  '/projects/fashion-personalization-platform/',
  '/experience/',
];
const deprecatedLabels = [
  '최근 수정',
  '사례 문서',
  '설계 판단',
  '선택한 구조와 제외한 대안',
  '대표 구현 근거',
  '대표 코드, 보호 규칙과 연결 테스트',
  '보호하는 규칙',
  '연결 테스트',
  '검증 근거',
  '실행한 입력과 확인한 상태',
  '실행 환경과 방법 상세 보기',
  '검증 수준',
  '현재 검증 범위',
  '아직 검증하지 않은 것',
  '다음 검증 단계',
  '페이지 목차',
  '사용 기술',
  '사용 범위',
  '경력과 구현 근거',
  'Backend Engineer',
  '시간대 변환 오류',
  'AWS SDK 전환과 테스트 표준화',
];

for (const route of routes.filter(isAuditRouteSelected)) {
  test(`${route} renders one H1 without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('body')).not.toContainText('undefined');
    for (const label of deprecatedLabels) {
      await expect(page.getByText(label, { exact: true })).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });
}

test('project filter works and code details keep implementation and tests visible', async ({ page }) => {
  await page.goto('/projects/');
  await page.getByRole('radio', { name: /^백엔드/ }).check();
  await expect(page.locator('[data-project-domain="Backend"]')).toHaveCount(3);
  await expect(page.locator('[data-project-domain="AI"]:visible')).toHaveCount(0);
  await expect(page.locator('#filter-status')).toHaveText('백엔드 3개 프로젝트');
  await expect(page.locator('[data-project-domain="Backend"] .domain')).toHaveText(['백엔드', '백엔드', '백엔드']);

  await page.goto('/projects/stockrush/');
  const firstEvidence = page.locator('.evidence').first();
  await expect(firstEvidence.getByRole('heading', { name: '구현 내용' })).toBeVisible();
  await expect(firstEvidence.getByRole('heading', { name: '관련 테스트' })).toBeVisible();
  await expect(firstEvidence.locator('.test-path')).toBeVisible();
});

test('Korean interface labels use the text font rather than the code font', async ({ page }) => {
  const codeFontPattern = /JetBrains Mono|Cascadia Mono|SFMono|Consolas/i;
  const expectTextFonts = async (selectors: string[]) => {
    const fontFamilies = await page.locator(selectors.join(', ')).evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).fontFamily),
    );
    expect(fontFamilies.length).toBeGreaterThan(0);
    fontFamilies.forEach((fontFamily) => expect(fontFamily).not.toMatch(codeFontPattern));
  };

  await page.goto('/projects/');
  await expectTextFonts(['.site-chrome-brand span', '.domain', '#filter-status']);

  await page.goto('/projects/stockrush/');
  await expectTextFonts([
    '.project-context',
    '.project-toc a',
    '.decision-item dt',
    '.evidence-count',
    '.evidence-context h4',
    '.verification-details summary',
    '.project-neighbors .neighbor-label',
  ]);
});

test('detail pages expose an explicit route back to the portfolio home', async ({ page }) => {
  for (const route of ['/projects/stockrush/', '/experience/']) {
    await page.goto(route);
    await expect(page.locator('.site-chrome-brand')).toHaveAttribute('href', '/');
    await expect(page.locator('.site-chrome-footer').getByRole('link', {name: '홈', exact: true})).toHaveAttribute('href', '/');
  }
});

test('experience page unifies the résumé summary and career evidence', async ({ page }) => {
  await page.goto('/experience/');
  await expect(page.getByRole('heading', { name: '경력·이력서' })).toBeVisible();
  await expect(page.locator('.site-chrome-footer').getByRole('link', {name: '이력서 PDF 다운로드', exact: true})).toHaveAttribute('href', '/downloads/resume.pdf');
  await expect(page.locator('.page-intro .lede')).toContainText('전체 경력');
  await expect(page.locator('main').getByRole('link', {name: '이력서 PDF 다운로드', exact: true})).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '주요 기여' })).toHaveCount(2);
  const currentExperience = page.locator('.experience-entry').first();
  await expect(currentExperience.getByRole('heading', { name: '이엠캐스트(주)' })).toBeVisible();
  expect(await currentExperience.locator('.responsibilities li').count()).toBeGreaterThan(0);
  await expect(currentExperience).not.toContainText('복합 식별자');
  await expect(currentExperience).not.toContainText('중복 실행');
  const previousExperience = page.locator('.experience-entry').nth(1);
  await expect(previousExperience.locator('.responsibilities li')).toHaveCount(4);
  await expect(previousExperience).toContainText('서울시 실시간 도시데이터');
  await expect(previousExperience).toContainText('인파관리 시스템');
  await expect(currentExperience).not.toContainText(/자격증명|액세스 키|CDN/);
  await expect(currentExperience.locator('.context')).toContainText('10곳 이상의 고객사를 직접 맡아');
  await expect(currentExperience).not.toContainText(/플랫폼 2\.0|3\.0 전환/);
  for (const signal of ['MSA', 'Redis', '자동 롤백', 'AI 에이전트']) {
    await expect(currentExperience).toContainText(signal);
  }
  await expect(page.locator('.experience-support .skill-groups:not(.project-skill-groups)')).toBeVisible();
  await expect(page.getByRole('heading', { name: '학력' })).toBeVisible();
});

test('print résumé focuses on professional history within two pages', async ({ page }) => {
  await page.goto('/resume/print/');
  await page.emulateMedia({ media: 'print' });
  const sheets = page.locator('main > .sheet');
  await expect(sheets).toHaveCount(2);
  await expect(sheets.first().getByRole('heading', { name: '이엠캐스트(주)' })).toBeVisible();
  await expect(sheets.first().getByRole('list').first()).toBeVisible();
  await expect(sheets.first().locator('.personal')).toHaveCount(0);
  await expect(sheets.nth(1).getByRole('heading', { name: '주식회사 화이트스캔' })).toBeVisible();
  await expect(sheets.nth(1).locator('.topic')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: '개인 프로젝트', exact: true })).toHaveCount(0);
  await expect(page.locator('.personal')).toHaveCount(0);
  // A4 at 96 CSS px/in; the approved sheet includes its own padding.
  for (const sheet of await sheets.all()) {
    const height = await sheet.evaluate(element => element.getBoundingClientRect().height);
    expect(height).toBeLessThanOrEqual(297 * 96 / 25.4);
  }
});

test('resume route redirects to the unified experience page', async ({ page }) => {
  await page.goto('/resume/');
  await page.waitForTimeout(250);
  const path = new URL(page.url()).pathname;
  if (path === '/resume/') {
    await expect(page.locator('meta[http-equiv="refresh"]')).toHaveAttribute('content', '0;url=/experience/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', '/experience/');
  } else {
    expect(path).toBe('/experience/');
    await expect(page.getByRole('heading', { name: '경력·이력서' })).toBeVisible();
  }
});

test('home navigation prioritizes career and labels personal projects', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('[aria-labelledby="experience-title"]')).toHaveCount(0);
  await expect(page.locator('#featured-projects')).toHaveCount(0);
  if (isMobile) {
    await page.getByRole('button', { name: '주 메뉴 열기' }).click();
  }
  const navigation = page.getByRole('navigation', { name: isMobile ? '주 메뉴' : '주 메뉴' });
  const links = navigation.getByRole('link');
  await expect(links).toHaveText(['경력·이력서', '실무 사례', '개인 프로젝트']);
  await expect(links.nth(0)).toHaveAttribute('href', '/experience/');
  await expect(links.nth(1)).toHaveAttribute('href', '/portfolio/');
  await expect(links.nth(2)).toHaveAttribute('href', '/projects/');
});

test('projects page heading levels do not skip from h1 to h3', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('.project-row h2 a')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'StockRush', exact: true })).toHaveAttribute('href', '/projects/stockrush/');
  await expect(page.locator('.project-row .project-proof, .project-row a[href*="github.com"]')).toHaveCount(0);
  const levels = await page.locator('main :is(h1, h2, h3, h4)').evaluateAll((headings) =>
    headings.map((heading) => Number(heading.tagName.slice(1))),
  );
  levels.forEach((level, index) => {
    const previous = levels[index - 1];
    if (previous) expect(level - previous).toBeLessThanOrEqual(1);
  });
});

test('navigation, document flow, and code evidence remain readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/projects/stockrush/');

  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toBeVisible();
  await expect(page.locator('.project-toc a')).toHaveText([
    '개요', '설계', '코드', '검증', '범위',
  ]);
  await expect(page.locator('.visual-wrap')).toBeVisible();
  await expect(page.locator('.evidence').first().getByText('구현 내용')).toBeVisible();
  await expect(page.locator('.evidence').first().getByText('관련 테스트')).toBeVisible();
  await expect(page.locator('.evidence[open]')).toHaveCount(1);
  await expect(page.locator('.evidence:not([open])')).toHaveCount(2);

  await context.close();
});

test('mobile project contents precede the article and follow the current section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile project only');
  await page.goto('/projects/stockrush/');

  const order = await page.locator('.project-layout').evaluate((layout) => ({
    toc: Array.from(layout.children).findIndex((child) => child.classList.contains('project-toc')),
    content: Array.from(layout.children).findIndex((child) => child.classList.contains('project-content')),
  }));
  expect(order.toc).toBeLessThan(order.content);

  const contentOrder = await page.locator('.project-content').evaluate((content) => ({
    overview: Array.from(content.children).findIndex((child) => child.id === 'overview'),
    visual: Array.from(content.children).findIndex((child) => child.classList.contains('visual-wrap')),
    decisions: Array.from(content.children).findIndex((child) => child.id === 'decisions'),
  }));
  expect(contentOrder.overview).toBeLessThan(contentOrder.visual);
  expect(contentOrder.visual).toBeLessThan(contentOrder.decisions);

  const verificationLink = page.locator('.project-toc a[href="#verification"]');
  await verificationLink.click();
  await expect(verificationLink).toHaveAttribute('aria-current', 'location');
});
