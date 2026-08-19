import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiSearch, FiFileText, FiCode, FiImage, FiArrowRight, FiClock, FiGlobe, FiZap } from 'react-icons/fi';

const PRESETS = [
  { label: 'JSONPlaceholder', url: 'https://jsonplaceholder.typicode.com/posts' },
  { label: 'Dev.to', url: 'https://dev.to' },
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Web_scraping' },
  { label: 'Unsplash', url: 'https://unsplash.com' }
];

export default function HeroInput() {
  const { 
    targetUrl, setTargetUrl, scrapeMode, setScrapeMode,
    extractOptions, toggleOption, scrapeUrl, loading, history 
  } = useScraperStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    scrapeUrl();
  };

  const handlePresetClick = (url) => {
    setTargetUrl(url);
    scrapeUrl(url);
  };

  return (
    <section className="py-6 mb-2">
      <div className="max-w-xl mx-auto text-center mb-5">
        <h2 className="text-2xl font-bold text-white tracking-tight mb-1.5">
          Intercept network traffic
        </h2>
        <p className="text-sm text-neutral-500 leading-relaxed">
          Capture XHR & Fetch requests with a headless Chromium browser. Extract APIs, text, JSON, and images.
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex items-center justify-center gap-1 mb-4">
        <button
          type="button"
          onClick={() => setScrapeMode('browser')}
          className={`px-3.5 py-1.5 rounded-l-lg text-xs font-medium border transition-colors cursor-pointer ${
            scrapeMode === 'browser'
              ? 'bg-neutral-800 text-white border-neutral-700'
              : 'bg-transparent text-neutral-500 border-neutral-800 hover:text-neutral-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <FiGlobe className="w-3 h-3" />
            Browser
          </span>
        </button>
        <button
          type="button"
          onClick={() => setScrapeMode('fast')}
          className={`px-3.5 py-1.5 rounded-r-lg text-xs font-medium border border-l-0 transition-colors cursor-pointer ${
            scrapeMode === 'fast'
              ? 'bg-neutral-800 text-white border-neutral-700'
              : 'bg-transparent text-neutral-500 border-neutral-800 hover:text-neutral-300'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <FiZap className="w-3 h-3" />
            Fast
          </span>
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="flex items-center gap-0 border border-neutral-800 rounded-lg bg-neutral-900/50 focus-within:border-neutral-600 transition-colors">
          <div className="flex items-center gap-2.5 px-3.5 flex-1">
            <FiSearch className="w-4 h-4 text-neutral-600 shrink-0" />
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com"
              required
              className="w-full bg-transparent border-none outline-none text-neutral-200 placeholder-neutral-600 text-sm py-2.5"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-white hover:bg-neutral-200 text-black rounded-r-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-neutral-400 border-t-black rounded-full animate-spin"></div>
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <span>Scrape</span>
                <FiArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {/* Options */}
        <div className="flex items-center justify-center gap-5 mt-3 text-xs text-neutral-500">
          {[
            { key: 'text', icon: FiFileText, label: 'Text' },
            { key: 'json', icon: FiCode, label: 'JSON & APIs' },
            { key: 'images', icon: FiImage, label: 'Images' }
          ].map(opt => (
            <label key={opt.key} className="flex items-center gap-1.5 cursor-pointer hover:text-neutral-300 transition-colors select-none">
              <input
                type="checkbox"
                checked={extractOptions[opt.key]}
                onChange={() => toggleOption(opt.key)}
                className="w-3.5 h-3.5 accent-white rounded"
              />
              <opt.icon className="w-3 h-3" />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </form>

      {/* Presets */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4 text-xs">
        <span className="text-neutral-600 mr-1">Try:</span>
        {PRESETS.map((p, i) => (
          <button
            key={i}
            onClick={() => handlePresetClick(p.url)}
            className="px-2.5 py-1 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-500 hover:text-neutral-200 transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2.5 text-xs">
          <FiClock className="w-3 h-3 text-neutral-600" />
          {history.map((item, i) => (
            <button
              key={i}
              onClick={() => handlePresetClick(item.url)}
              className="px-2.5 py-1 rounded-md text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800/50 transition-colors truncate max-w-[180px] cursor-pointer"
              title={item.url}
            >
              {item.title || item.url}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
