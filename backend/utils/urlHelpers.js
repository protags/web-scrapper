import { AUDIO_VIDEO_EXTS } from '../config/constants.js';

export function isAudioVideoUrl(urlStr) {
  if (!urlStr) return false;
  try {
    const cleanUrl = urlStr.toLowerCase().split('?')[0].split('#')[0];
    return AUDIO_VIDEO_EXTS.some(ext => cleanUrl.endsWith(ext));
  } catch (e) {
    return false;
  }
}

export function resolveUrl(relative, base) {
  try {
    return new URL(relative, base).href;
  } catch (e) {
    return relative;
  }
}

export function isThirdPartyUrl(targetUrl, baseUrl) {
  try {
    const targetHost = new URL(targetUrl).hostname.toLowerCase();
    const baseHost = new URL(baseUrl).hostname.toLowerCase();
    return targetHost !== baseHost;
  } catch (e) {
    return false;
  }
}
