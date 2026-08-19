import axios from 'axios';
import { runPlaywrightInterception } from '../services/playwrightScraper.js';
import { parseHtmlContent } from '../services/htmlParser.js';
import { DEFAULT_USER_AGENT } from '../config/constants.js';

export async function scrapeTargetUrl(req, res) {
  const { url, extractOptions = { text: true, json: true, images: true }, mode = 'browser' } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'Target URL is required' });
  }

  let formattedUrl = url.trim();
  if (!/^https?:\/\//i.test(formattedUrl)) {
    formattedUrl = 'https://' + formattedUrl;
  }

  const startTime = Date.now();
  let html = '';
  let statusCode = 200;
  let finalUrl = formattedUrl;
  let interceptedApis = [];
  let interceptedJsonPayloads = [];

  // Mode A: Playwright Dynamic Interceptor
  if (mode !== 'fast') {
    const browserResult = await runPlaywrightInterception(formattedUrl);
    html = browserResult.html;
    statusCode = browserResult.statusCode;
    finalUrl = browserResult.finalUrl;
    interceptedApis = browserResult.interceptedApis;
    interceptedJsonPayloads = browserResult.interceptedJsonPayloads;
  }

  // Mode B Fallback: Fast Axios fetch if browser mode returned no HTML
  if (!html) {
    try {
      const response = await axios.get(formattedUrl, {
        timeout: 15000,
        headers: {
          'User-Agent': DEFAULT_USER_AGENT
        },
        validateStatus: () => true
      });
      html = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
      statusCode = response.status;
      finalUrl = response.request?.res?.responseUrl || formattedUrl;
    } catch (e) {
      return res.status(500).json({ error: `Failed to fetch target URL: ${e.message}` });
    }
  }

  const responseTime = Date.now() - startTime;
  const parsedData = parseHtmlContent(html, finalUrl, extractOptions, interceptedJsonPayloads);

  return res.json({
    success: true,
    url: finalUrl,
    statusCode,
    responseTimeMs: responseTime,
    contentType: 'text/html',
    mode: mode === 'fast' ? 'Fast Static Scraper' : 'Playwright Dynamic Chromium Interceptor',
    summary: {
      textCount: parsedData.textList.length,
      jsonCount: parsedData.jsonList.length,
      apiCount: interceptedApis.length,
      imageCount: parsedData.imageList.length
    },
    data: {
      metadata: parsedData.metadata,
      text: parsedData.textList,
      jsonList: parsedData.jsonList,
      openApis: interceptedApis,
      images: parsedData.imageList
    }
  });
}

export async function proxyImage(req, res) {
  const imageUrl = req.query.url;
  if (!imageUrl) return res.status(400).send('Image URL required');

  try {
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 10000,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT
      }
    });

    const contentType = response.headers['content-type'] || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(response.data);
  } catch (e) {
    return res.status(404).send('Failed to fetch image');
  }
}

export async function testEndpoint(req, res) {
  const { endpointUrl } = req.body;
  if (!endpointUrl) return res.status(400).json({ error: 'Endpoint URL is required' });

  try {
    const start = Date.now();
    const response = await axios.get(endpointUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        'Accept': 'application/json, text/plain, */*'
      },
      validateStatus: () => true
    });

    return res.json({
      success: true,
      status: response.status,
      timeMs: Date.now() - start,
      headers: response.headers,
      data: response.data
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
