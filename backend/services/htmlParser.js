import * as cheerio from 'cheerio';
import { resolveUrl, isAudioVideoUrl } from '../utils/urlHelpers.js';

export function parseHtmlContent(html, finalUrl, extractOptions = {}, interceptedJsonPayloads = []) {
  const $ = cheerio.load(html);

  // 1. Metadata
  const metadata = {
    title: $('title').first().text().trim() || $('meta[property="og:title"]').attr('content') || 'Untitled Page',
    description: $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '',
    keywords: $('meta[name="keywords"]').attr('content') || '',
    author: $('meta[name="author"]').attr('content') || '',
    ogImage: resolveUrl($('meta[property="og:image"]').attr('content') || '', finalUrl),
    canonical: $('link[rel="canonical"]').attr('href') || finalUrl
  };

  // 2. Text Elements
  const textList = [];
  if (extractOptions.text !== false) {
    $('h1, h2, h3, h4, h5, h6').each((i, el) => {
      const text = $(el).text().trim().replace(/\s+/g, ' ');
      if (text) {
        textList.push({
          type: 'heading',
          level: el.tagName.toUpperCase(),
          content: text
        });
      }
    });

    $('p, article, section blockquote').each((i, el) => {
      const text = $(el).text().trim().replace(/\s+/g, ' ');
      if (text && text.length > 10) {
        textList.push({
          type: 'paragraph',
          tag: el.tagName.toLowerCase(),
          content: text
        });
      }
    });

    $('ul, ol').each((i, el) => {
      const items = [];
      $(el).find('li').each((j, li) => {
        const itemText = $(li).text().trim().replace(/\s+/g, ' ');
        if (itemText) items.push(itemText);
      });
      if (items.length > 0 && items.length < 50) {
        textList.push({
          type: 'list',
          tag: el.tagName.toLowerCase(),
          items: items.slice(0, 15),
          content: items.join(' | ')
        });
      }
    });

    $('table').each((i, el) => {
      const headers = [];
      $(el).find('th').each((j, th) => headers.push($(th).text().trim()));
      const rows = [];
      $(el).find('tr').each((j, tr) => {
        const rowData = [];
        $(tr).find('td').each((k, td) => rowData.push($(td).text().trim()));
        if (rowData.length > 0) rows.push(rowData);
      });

      if (headers.length > 0 || rows.length > 0) {
        textList.push({
          type: 'table',
          headers,
          rows: rows.slice(0, 10),
          content: `Table with ${rows.length} rows`
        });
      }
    });
  }

  // 3. Embedded JSON Scripts
  const jsonList = [...interceptedJsonPayloads];
  if (extractOptions.json !== false) {
    $('script').each((i, el) => {
      const scriptId = $(el).attr('id') || `script-${i+1}`;
      const scriptType = $(el).attr('type') || '';
      const raw = $(el).html()?.trim();

      if (scriptId === '__NEXT_DATA__' || scriptId.includes('NEXT') || scriptId.includes('STATE') || scriptType.includes('json')) {
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            jsonList.push({
              id: scriptId,
              type: scriptId === '__NEXT_DATA__' ? 'Next.js React Hydration Data' : scriptType || 'application/json',
              data: parsed,
              rawText: raw
            });
          } catch (e) {
            // Ignore non-json
          }
        }
      }
    });
  }

  // 4. Image Assets (Strictly filter out audio/video)
  const imageList = [];
  const seenImages = new Set();
  if (extractOptions.images !== false) {
    $('img').each((i, el) => {
      const rawSrc = $(el).attr('src') || $(el).attr('data-src') || $(el).attr('srcset')?.split(' ')[0];
      if (!rawSrc) return;

      const absUrl = resolveUrl(rawSrc, finalUrl);
      if (!absUrl || seenImages.has(absUrl) || isAudioVideoUrl(absUrl) || absUrl.startsWith('data:image/svg+xml;base64,')) return;

      seenImages.add(absUrl);
      imageList.push({
        url: absUrl,
        alt: $(el).attr('alt') || 'Image asset',
        title: $(el).attr('title') || '',
        width: $(el).attr('width') || 'auto',
        height: $(el).attr('height') || 'auto',
        type: absUrl.split('.').pop()?.split('?')[0] || 'img'
      });
    });
  }

  return {
    metadata,
    textList,
    jsonList,
    imageList
  };
}
