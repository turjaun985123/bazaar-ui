/**
 * BazaarUI live browser check — run in CI only:
 *   node tools/browser-check.mjs
 *
 * Serves the repository statically on localhost and drives headless
 * Chromium (Playwright, a devDependency — the library and showcase stay
 * zero-dependency) at mobile and desktop widths, asserting:
 *   - zero console errors, page errors, failed requests, or HTTP >= 400
 *   - no horizontal overflow (scrollWidth <= clientWidth)
 *   - zero dead links (href="#") and zero broken in-page anchors,
 *     including links inside shadow DOM
 *   - cart badges start empty everywhere (header + mobile bottom nav),
 *     then read 1 after add-to-cart, with a toast
 *   - cart drawer opens and closes
 *   - dark-mode toggle flips the theme both ways
 *   - component search filters the index
 * Screenshots land in artifacts/browser-check/ for CI artifact upload.
 * Every assertion failure names the viewport and the check.
 */
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const screenshotDir = join(root, 'artifacts', 'browser-check');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const filePath = normalize(join(root, pathname));
    if (!filePath.startsWith(root)) throw new Error('outside root');
    const body = await readFile(filePath);
    response.writeHead(200, { 'content-type': MIME[extname(filePath)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' });
    response.end('not found');
  }
});

const VIEWPORTS = [
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
];

function assert(viewport, check, condition, detail = '') {
  if (!condition) {
    throw new Error(`ASSERTION FAILED [${viewport}] ${check}${detail ? ` — ${detail}` : ''}`);
  }
  console.log(`  ✓ [${viewport}] ${check}${detail ? ` (${detail})` : ''}`);
}

async function overflow(page) {
  return page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));
}

async function cartBadges(page) {
  return page.evaluate(() => {
    const headerBadges = [...document.querySelectorAll('bz-market-header')].map((header) =>
      header.shadowRoot?.querySelector('[data-act="cart"] .badge')?.textContent ?? null);
    const navBadges = [...document.querySelectorAll('bz-mobile-bottom-nav')].map((nav) =>
      nav.shadowRoot?.querySelector('.badge')?.textContent ?? null);
    return { headerBadges, navBadges };
  });
}

async function checkViewport(browser, baseUrl, viewport) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) => failedRequests.push(request.url()));
  page.on('response', (response) => {
    if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
  });

  try {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => document.querySelectorAll('.component-section').length === 32
        && document.querySelector('bz-mobile-bottom-nav')?.shadowRoot?.querySelector('nav'),
    );
    await page.screenshot({ path: join(screenshotDir, `${viewport.name}.png`) });

    const initial = await overflow(page);
    assert(viewport.name, 'no horizontal overflow on load',
      initial.scrollWidth <= initial.clientWidth && initial.bodyScrollWidth <= initial.clientWidth,
      `scrollWidth=${initial.scrollWidth} bodyScrollWidth=${initial.bodyScrollWidth} clientWidth=${initial.clientWidth}`);

    const links = await page.evaluate(() => {
      const hrefs = [];
      const collect = (node) => {
        for (const anchor of node.querySelectorAll('a[href]')) hrefs.push(anchor.getAttribute('href'));
        for (const element of node.querySelectorAll('*')) {
          if (element.shadowRoot) collect(element.shadowRoot);
        }
      };
      collect(document);
      return {
        total: hrefs.length,
        dead: hrefs.filter((href) => href === '#'),
        brokenAnchors: hrefs.filter((href) => href.startsWith('#') && href.length > 1
          && !document.getElementById(decodeURIComponent(href.slice(1)))),
      };
    });
    assert(viewport.name, 'zero dead links', links.dead.length === 0,
      `${links.total} links scanned incl. shadow DOM, dead=${links.dead.length}`);
    assert(viewport.name, 'zero broken in-page anchors', links.brokenAnchors.length === 0,
      links.brokenAnchors.join(', ') || 'all anchors resolve');

    const before = await cartBadges(page);
    assert(viewport.name, 'cart badges start empty (empty cart)',
      before.headerBadges.every((badge) => badge === null)
        && before.navBadges.every((badge) => badge === null),
      `headers=${JSON.stringify(before.headerBadges)} mobileNav=${JSON.stringify(before.navBadges)}`);

    await page.fill('#component-search', 'cart');
    await page.waitForFunction(
      () => document.querySelector('#result-count')?.textContent.includes('5 of 32'),
    );
    const visibleAfterSearch = await page.evaluate(
      () => [...document.querySelectorAll('.component-section')].filter((s) => !s.hidden).length,
    );
    assert(viewport.name, 'component search filters', visibleAfterSearch === 5,
      `visible=${visibleAfterSearch} for query "cart"`);
    await page.fill('#component-search', '');
    await page.waitForFunction(
      () => document.querySelector('#result-count')?.textContent.includes('all 32'),
    );

    const themeBefore = await page.evaluate(() => document.documentElement.dataset.theme ?? 'light');
    await page.click('#theme-toggle');
    const themeAfter = await page.evaluate(() => document.documentElement.dataset.theme ?? 'light');
    await page.click('#theme-toggle');
    const themeRestored = await page.evaluate(() => document.documentElement.dataset.theme ?? 'light');
    assert(viewport.name, 'dark-mode toggle flips both ways',
      themeBefore === 'light' && themeAfter === 'dark' && themeRestored === 'light',
      `${themeBefore} -> ${themeAfter} -> ${themeRestored}`);

    await page.locator('#bz-product-card bz-product-card button.add').first().click();
    await page.waitForFunction(() => {
      const toast = document.querySelector('#global-toasts')
        ?.shadowRoot?.querySelector('.toast');
      return toast && toast.textContent.includes('Added to cart');
    });
    const after = await cartBadges(page);
    assert(viewport.name, 'add-to-cart badge empty -> 1 everywhere, toast shown',
      after.headerBadges.length > 0 && after.headerBadges.every((badge) => badge === '1')
        && after.navBadges.length > 0 && after.navBadges.every((badge) => badge === '1'),
      `headers=${JSON.stringify(after.headerBadges)} mobileNav=${JSON.stringify(after.navBadges)}`);

    await page.locator('#global-header button[data-act="cart"]').click();
    await page.waitForFunction(() => document.querySelector('#global-drawer')?.hasAttribute('open'));
    assert(viewport.name, 'cart drawer opens', true);
    await page.locator('#global-drawer button.close').click();
    await page.waitForFunction(() => !document.querySelector('#global-drawer')?.hasAttribute('open'));
    assert(viewport.name, 'cart drawer closes', true);

    const final = await overflow(page);
    assert(viewport.name, 'no horizontal overflow after interactions',
      final.scrollWidth <= final.clientWidth && final.bodyScrollWidth <= final.clientWidth,
      `scrollWidth=${final.scrollWidth} bodyScrollWidth=${final.bodyScrollWidth} clientWidth=${final.clientWidth}`);

    assert(viewport.name, 'zero console errors', consoleErrors.length === 0,
      consoleErrors.join(' | ') || 'count=0');
    assert(viewport.name, 'zero page errors', pageErrors.length === 0,
      pageErrors.join(' | ') || 'count=0');
    assert(viewport.name, 'zero failed requests', failedRequests.length === 0,
      failedRequests.join(' | ') || 'count=0');
  } finally {
    await context.close();
  }
}

await mkdir(screenshotDir, { recursive: true });
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;
console.log(`BazaarUI browser check serving ${baseUrl}`);

let browser;
try {
  browser = await chromium.launch({ args: ['--no-sandbox'] });
  for (const viewport of VIEWPORTS) {
    console.log(`Viewport ${viewport.name}:`);
    await checkViewport(browser, baseUrl, viewport);
  }
  console.log('BazaarUI browser check passed at mobile 390x844 and desktop 1440x900:');
  console.log('  console errors: 0, page errors: 0, failed requests: 0');
  console.log(`  screenshots: artifacts/browser-check/{${VIEWPORTS.map((v) => v.name).join(',')}}.png`);
} finally {
  await browser?.close();
  server.close();
}
