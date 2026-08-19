import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiLayout, FiFileText, FiCode, FiImage, FiDownload, FiSearch } from 'react-icons/fi';

export default function TabNavigation() {
  const { activeTab, setActiveTab, searchQuery, setSearchQuery, scrapedData } = useScraperStore();
  if (!scrapedData) return null;

  const { summary } = scrapedData;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiLayout },
    { id: 'text', label: 'Text', icon: FiFileText, count: summary.textCount },
    { id: 'json', label: 'APIs & JSON', icon: FiCode, count: summary.jsonCount + summary.apiCount },
    { id: 'images', label: 'Images', icon: FiImage, count: summary.imageCount },
    { id: 'export', label: 'Export', icon: FiDownload }
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 mb-4">
      <div className="flex items-center gap-0 -mb-px">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2.5 text-xs font-medium flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-white text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span className={`ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium tabular-nums ${
                  isActive ? 'bg-neutral-800 text-neutral-300' : 'bg-neutral-900 text-neutral-600'
                }`}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="relative mb-1.5">
        <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-600" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter..."
          className="bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs rounded-md pl-8 pr-3 py-1.5 outline-none focus:border-neutral-600 transition-colors placeholder-neutral-600 w-44"
        />
      </div>
    </div>
  );
}
