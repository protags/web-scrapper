import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiClock, FiFileText, FiCode, FiImage } from 'react-icons/fi';

export default function MetricsGrid() {
  const { scrapedData } = useScraperStore();
  if (!scrapedData) return null;

  const { summary, responseTimeMs, mode } = scrapedData;

  const metrics = [
    { label: 'Response Time', value: `${responseTimeMs}ms`, icon: FiClock },
    { label: 'Text Nodes', value: summary.textCount, icon: FiFileText },
    { label: 'APIs & JSON', value: summary.jsonCount + summary.apiCount, icon: FiCode },
    { label: 'Images', value: summary.imageCount, icon: FiImage }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        return (
          <div key={i} className="bg-neutral-900 border border-neutral-800 rounded-lg p-3.5 flex items-center gap-3">
            <Icon className="w-4 h-4 text-neutral-500 shrink-0" />
            <div>
              <span className="text-lg font-semibold text-white tabular-nums">{m.value}</span>
              <p className="text-[11px] text-neutral-500">{m.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
