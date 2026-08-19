# OmniScrape

A modern full-stack web scraper, network traffic interceptor, and API extractor built with **Node.js**, **Express**, **Playwright**, **React**, **Vite**, and **Tailwind CSS**.

OmniScrape launches a headless Chromium browser instance to intercept real-time XHR and Fetch network calls, parse structured HTML content, extract JSON-LD & page state (`__NEXT_DATA__`), and identify open API endpoints.

---

## Key Features

- **Real-Time Network Interception**: Listens to network requests on target pages using Playwright to discover hidden REST/GraphQL endpoints and JSON payloads.
- **Dual Scraping Engine Modes**:
  - **Browser Mode**: Full Playwright Chromium automation with network event listeners and JavaScript execution.
  - **Fast Mode**: Lightweight static HTML fetch via Axios and Cheerio for high-speed content parsing.
- **Structured Content Extraction**: Extracts headings, text blocks, image metadata, JSON-LD, and Next.js page state.
- **Dynamic Chromium Resolution**: Automatically detects system Chrome/Chromium binaries across Linux, Windows, and macOS without requiring hardcoded paths.
- **Image Proxying**: Built-in backend proxy route to preview scraped images safely while bypassing CORS and hotlink restrictions.
- **Multi-Format Export**: Export structured extraction results into `JSON`, `CSV`, or `Markdown` reports.
- **Clean Dashboard UI**: Developer-centric dark theme inspired by modern developer tool dashboards.

---

## Tech Stack

### Backend
- **Node.js** (ES Modules)
- **Express.js** (REST API)
- **Playwright** (Chromium Browser Engine & Network Interception)
- **Cheerio** (Fast HTML Parser)
- **Axios** (HTTP Client)
- **dotenv** (Environment Configuration)

### Frontend
- **React 18** (Vite)
- **Tailwind CSS v4**
- **Zustand** (State Management)
- **Framer Motion** (Transitions)
- **React Icons** (Feather Icons)
- **React Hot Toast** (Toast Notifications)

---

## System Requirements

- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- **OS**: Linux (Ubuntu/Debian/Fedora/Arch), Windows 10/11, or macOS

---

## Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/web-scrapping-project.git
cd web-scrapping-project
```

---

### Linux Setup Instructions

#### Step 1: Install Dependencies
Install dependencies for both root, backend, and frontend with a single command:
```bash
npm run postinstall
```
*Or manually:*
```bash
npm install
npm --prefix backend install
npm --prefix client install
```

#### Step 2: Install Playwright Chromium Browser & System Dependencies
On Linux systems, install the Playwright Chromium browser and required system libraries:
```bash
npx playwright install chromium
npx playwright install-deps chromium
```

---

### Windows Setup Instructions

#### Step 1: Install Dependencies
Open PowerShell or Command Prompt in the project folder and run:
```bash
npm run postinstall
```
*Or manually:*
```bash
npm install
npm --prefix backend install
npm --prefix client install
```

#### Step 2: Install Playwright Chromium Browser
```bash
npx playwright install chromium
```

> **Note for Windows Users**: If you already have Google Chrome or Microsoft Edge installed on your Windows machine, OmniScrape will automatically detect `chrome.exe` or `msedge.exe` dynamically!

---

## Environment Configuration

Create a `.env` file in the `backend/` directory (or use default values):

```env
PORT=5000
NODE_ENV=development
# Optional: Force custom Chrome/Chromium binary path
# CHROME_PATH=/usr/bin/google-chrome
```

---

## Running the Project

### Option A: Development Mode (Backend + Frontend Concurrent)
Runs backend server on port `5000` and Vite dev server on port `5173`:
```bash
npm run dev
```
Open **http://localhost:5173** in your browser.

---

### Option B: Production Mode
Build the React frontend and serve both backend and frontend on port `5000`:

1. Build the production client bundle:
   ```bash
   npm run build
   ```

2. Start the Express server:
   ```bash
   npm start
   ```

3. Open **http://localhost:5000** in your browser.

---

## Project Architecture

```
.
├── backend/                  # Express API Server
│   ├── config/               # Configuration & Constants
│   ├── controllers/          # API Request Handlers
│   ├── routes/               # Express Route Definitions
│   ├── services/             # Business Logic & Browser Engine
│   │   ├── playwrightScraper.js  # Playwright Browser Automation & Interceptor
│   │   ├── htmlParser.js        # Cheerio & DOM Parsing Service
│   │   └── exportService.js     # Data Exporters
│   ├── utils/                # Helper Utilities
│   │   └── chromiumResolver.js  # Cross-Platform Dynamic Chromium Finder
│   ├── package.json
│   └── server.js             # Modular Entry Point
│
├── client/                   # React Frontend (Vite)
│   ├── src/
│   │   ├── components/       # UI Components (Navbar, HeroInput, MetricsGrid, Tabs, etc.)
│   │   ├── store/            # Zustand Global Store
│   │   ├── App.jsx           # Main App Container
│   │   ├── index.css         # Minimal Modern Styling & Scrollbars
│   │   └── main.jsx          # React Entry Point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── package.json              # Root Orchestration Scripts
└── README.md
```

---

## API Endpoints Reference

### `POST /api/scrape`
Executes a scraping operation on the target URL.

**Request Body**:
```json
{
  "url": "https://example.com",
  "mode": "browser",
  "extractOptions": {
    "text": true,
    "json": true,
    "images": true
  }
}
```

**Response**:
```json
{
  "success": true,
  "url": "https://example.com",
  "mode": "Real Browser Network Interceptor",
  "responseTimeMs": 1420,
  "contentType": "text/html",
  "summary": {
    "textCount": 42,
    "jsonCount": 2,
    "imageCount": 15,
    "apiCount": 8
  },
  "data": {
    "metadata": { "title": "...", "description": "...", "canonical": "..." },
    "text": [ { "type": "heading", "level": "H1", "content": "..." } ],
    "openApis": [ { "url": "...", "method": "GET", "status": 200, "isThirdParty": false } ],
    "jsonList": [ ... ],
    "images": [ { "url": "...", "alt": "...", "width": 800, "height": 600 } ]
  }
}
```

### `POST /api/test-endpoint`
Performs an HTTP status check on a captured API endpoint.

**Request Body**:
```json
{
  "endpointUrl": "https://api.example.com/v1/data"
}
```

### `GET /api/proxy-image?url=<IMAGE_URL>`
Proxies external images to safely bypass CORS and referrer checks in image previews.

---

## Dynamic Binary Path Finder Logic

OmniScrape resolves Chromium executables dynamically across operating systems in the following order:

1. Environment variables (`CHROME_PATH`, `CHROME_BIN`)
2. Playwright native Chromium executable path (`chromium.executablePath()`)
3. Standard OS binary locations:
   - **Windows**: `Google Chrome`, `Microsoft Edge`, `ms-playwright` in `Program Files` and `AppData`
   - **Linux**: `/usr/bin/google-chrome`, `/usr/bin/chromium`, `/snap/bin/chromium`, `~/.cache/ms-playwright`
   - **macOS**: `/Applications/Google Chrome.app`, `/Applications/Chromium.app`, `~/Library/Caches/ms-playwright`

---

## License

MIT &copy; 2026 protag
# web-scrapper
