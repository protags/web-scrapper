import fs from 'fs';
import path from 'path';
import os from 'os';
import { chromium } from 'playwright';

export function getDynamicChromiumPath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }

  try {
    const defaultPlaywrightPath = chromium.executablePath();
    if (defaultPlaywrightPath && fs.existsSync(defaultPlaywrightPath)) {
      return defaultPlaywrightPath;
    }
  } catch (e) {}

  const home = os.homedir();
  const isWin = process.platform === 'win32';
  const isMac = process.platform === 'darwin';

  const candidatePaths = [];

  if (isWin) {
    const programFiles = process.env['ProgramFiles'] || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const localAppData = process.env['LOCALAPPDATA'] || path.join(home, 'AppData', 'Local');

    candidatePaths.push(
      path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(localAppData, 'ms-playwright'),
      path.join(localAppData, 'Puppeteer')
    );
  } else if (isMac) {
    candidatePaths.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      path.join(home, 'Library', 'Caches', 'ms-playwright'),
      path.join(home, 'Library', 'Caches', 'puppeteer')
    );
  } else {
    // Linux
    candidatePaths.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      path.join(home, '.cache', 'ms-playwright'),
      path.join(home, '.cache', 'puppeteer')
    );
  }

  for (const itemPath of candidatePaths) {
    if (!fs.existsSync(itemPath)) continue;

    try {
      const stat = fs.statSync(itemPath);
      if (stat.isFile()) {
        return itemPath;
      } else if (stat.isDirectory()) {
        const foundExe = findExeInDir(itemPath);
        if (foundExe) return foundExe;
      }
    } catch (e) {}
  }

  return undefined;
}

function findExeInDir(dirPath) {
  try {
    const files = fs.readdirSync(dirPath, { recursive: true });
    for (const f of files) {
      const fullPath = path.join(dirPath, f.toString());
      if (fs.existsSync(fullPath)) {
        const stat = fs.statSync(fullPath);
        if (stat.isFile()) {
          const lower = fullPath.toLowerCase();
          if (
            lower.endsWith('chrome') ||
            lower.endsWith('chrome.exe') ||
            lower.endsWith('chromium') ||
            lower.endsWith('chrome-headless-shell') ||
            lower.endsWith('msedge.exe')
          ) {
            return fullPath;
          }
        }
      }
    }
  } catch (e) {}
  return undefined;
}
