import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiGlobe, FiCheck, FiX, FiCopy, FiExternalLink } from 'react-icons/fi';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function OverviewTab() {
  const { scrapedData } = useScraperStore();
  if (!scrapedData) return null;

  const { url, contentType, data: { metadata, openApis } } = scrapedData;

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid grid-cols-1 lg:grid-cols-5 gap-4"
    >
      {/* Left — Metadata */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Page Info</h3>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-[11px] text-neutral-600 mb-0.5">URL</dt>
              <dd>
                <a href={url} target="_blank" rel="noreferrer" className="font-mono text-xs text-neutral-300 hover:text-white break-all transition-colors">
                  {url}
                </a>
              </dd>
            </div>
            <div className="border-t border-neutral-800 pt-3">
              <dt className="text-[11px] text-neutral-600 mb-0.5">Title</dt>
              <dd className="text-neutral-200 font-medium text-sm">{metadata.title || '—'}</dd>
            </div>
            <div className="border-t border-neutral-800 pt-3">
              <dt className="text-[11px] text-neutral-600 mb-0.5">Description</dt>
              <dd className="text-neutral-400 text-xs leading-relaxed">{metadata.description || 'No description available.'}</dd>
            </div>
            <div className="border-t border-neutral-800 pt-3 flex gap-6">
              <div>
                <dt className="text-[11px] text-neutral-600 mb-0.5">Content-Type</dt>
                <dd><code className="text-xs text-neutral-400 bg-neutral-800 px-1.5 py-0.5 rounded">{contentType || 'text/html'}</code></dd>
              </div>
              <div>
                <dt className="text-[11px] text-neutral-600 mb-0.5">Canonical</dt>
                <dd className="font-mono text-xs text-neutral-500 truncate max-w-[200px]">{metadata.canonical || url}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Extraction Rules</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2 text-neutral-400">
              <FiCheck className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
              <span>Text, headings, lists, tables, JSON-LD, __NEXT_DATA__, API URLs, images</span>
            </div>
            <div className="flex items-start gap-2 text-neutral-400">
              <FiX className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
              <span>Audio (.mp3, .wav) and video (.mp4, .webm) excluded</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right — APIs */}
      <div className="lg:col-span-3 bg-neutral-900 border border-neutral-800 rounded-lg p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Discovered APIs <span className="text-neutral-600 normal-case">({openApis.length})</span>
          </h3>
        </div>

        {openApis.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-10">
            <p className="text-xs text-neutral-600">No API endpoints captured.</p>
          </div>
        ) : (
          <div className="space-y-1.5 overflow-y-auto max-h-[420px]">
            {openApis.map((api, i) => (
              <div key={i} className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-neutral-800/50 group transition-colors">
                <FiGlobe className="w-3 h-3 text-neutral-600 shrink-0" />
                <span className="font-mono text-xs text-neutral-400 truncate flex-1" title={api.url}>
                  {api.url}
                </span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => copyText(api.url)} className="p-1 rounded hover:bg-neutral-700 text-neutral-500 hover:text-white transition-colors cursor-pointer">
                    <FiCopy className="w-3 h-3" />
                  </button>
                  <a href={api.url} target="_blank" rel="noreferrer" className="p-1 rounded hover:bg-neutral-700 text-neutral-500 hover:text-white transition-colors">
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
