import { chromium } from 'playwright';
import { getDynamicChromiumPath } from '../utils/chromiumResolver.js';
import { isAudioVideoUrl, isThirdPartyUrl } from '../utils/urlHelpers.js';
import { DEFAULT_USER_AGENT } from '../config/constants.js';

export async function runPlaywrightInterception(formattedUrl) {
  const interceptedApis = new Map();
  const interceptedJsonPayloads = [];
  let html = '';
  let statusCode = 200;
  let finalUrl = formattedUrl;
  let browser = null;

  try {
    const execPath = getDynamicChromiumPath();
    const launchOptions = {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ]
    };
    if (execPath) {
      launchOptions.executablePath = execPath;
    }

    browser = await chromium.launch(launchOptions);
    const context = await browser.newContext({
      userAgent: DEFAULT_USER_AGENT,
      viewport: { width: 1280, height: 900 }
    });

    const page = await context.newPage();

    // Outgoing Requests Interceptor
    page.on('request', (request) => {
      try {
        const reqUrl = request.url();
        const reqMethod = request.method();
        const resourceType = request.resourceType();

        if (isAudioVideoUrl(reqUrl) || reqUrl.startsWith('data:')) return;

        if (resourceType === 'fetch' || resourceType === 'xhr' || reqUrl.includes('/api/') || reqUrl.includes('graphql') || reqUrl.includes('.json')) {
          if (!interceptedApis.has(reqUrl)) {
            const isThirdParty = isThirdPartyUrl(reqUrl, formattedUrl);
            interceptedApis.set(reqUrl, {
              url: reqUrl,
              method: reqMethod,
              status: 'Sent (Pending)',
              contentType: resourceType.toUpperCase(),
              resourceType: resourceType.toUpperCase(),
              isThirdParty,
              description: isThirdParty ? `Third-Party ${resourceType.toUpperCase()} Request` : `Internal ${resourceType.toUpperCase()} Request`
            });
          }
        }
      } catch (e) {}
    });

    // Incoming Responses Interceptor
    page.on('response', async (response) => {
      try {
        const reqUrl = response.url();
        const reqMethod = response.request().method();
        const resStatus = response.status();
        const headers = response.headers();
        const contentType = headers['content-type'] || '';
        const resourceType = response.request().resourceType();

        if (isAudioVideoUrl(reqUrl) || reqUrl.startsWith('data:')) return;

        const isXhrOrApi = 
          resourceType === 'fetch' ||
          resourceType === 'xhr' ||
          contentType.includes('json') ||
          contentType.includes('graphql') ||
          reqUrl.includes('/api/') ||
          reqUrl.includes('/v1/') ||
          reqUrl.includes('/v2/') ||
          reqUrl.includes('/v3/') ||
          reqUrl.includes('/graphql') ||
          reqUrl.includes('.json') ||
          reqUrl.includes('supabase') ||
          reqUrl.includes('firebase');

        if (isXhrOrApi) {
          const isThirdParty = isThirdPartyUrl(reqUrl, formattedUrl);
          interceptedApis.set(reqUrl, {
            url: reqUrl,
            method: reqMethod,
            status: resStatus,
            contentType: contentType.split(';')[0] || resourceType.toUpperCase(),
            resourceType: resourceType.toUpperCase(),
            isThirdParty,
            description: isThirdParty ? `Third-Party ${resourceType.toUpperCase()} (${resStatus})` : `Internal ${resourceType.toUpperCase()} (${resStatus})`
          });

          if (contentType.includes('json') && resStatus >= 200 && resStatus < 400) {
            try {
              const jsonBody = await response.json();
              interceptedJsonPayloads.push({
                id: `playwright-xhr-${interceptedJsonPayloads.length + 1}`,
                type: `Playwright XHR/Fetch Response (${resStatus})`,
                sourceUrl: reqUrl,
                data: jsonBody,
                rawText: JSON.stringify(jsonBody, null, 2)
              });
            } catch (e) {
              // Ignore non-json bodies
            }
          }
        }
      } catch (e) {}
    });

    const pageResponse = await page.goto(formattedUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 25000
    });

    if (pageResponse) {
      statusCode = pageResponse.status();
      finalUrl = page.url();
    }

    // Auto-scroll to trigger lazy-loaded XHR feeds
    await page.evaluate(() => {
      window.scrollBy(0, 750);
    });

    await new Promise(r => setTimeout(r, 2500));

    html = await page.content();
    await browser.close();

  } catch (browserError) {
    console.warn('Playwright interceptor fallback:', browserError.message);
    if (browser) {
      try { await browser.close(); } catch (e) {}
    }
  }

  return {
    html,
    statusCode,
    finalUrl,
    interceptedApis: Array.from(interceptedApis.values()),
    interceptedJsonPayloads
  };
}
