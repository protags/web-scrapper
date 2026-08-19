import React, { useState } from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiCopy, FiExternalLink, FiPlay, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function JsonTab() {
  const { scrapedData, testApiEndpoint, searchQuery } = useScraperStore();
  const [testingUrl, setTestingUrl] = useState(null);
  const [expandedPayloads, setExpandedPayloads] = useState(new Set());

  if (!scrapedData) return null;

  const { data: { jsonList, openApis } } = scrapedData;

  const filteredApis = openApis.filter(api => !searchQuery || api.url.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleTest = async (url) => {
    setTestingUrl(url);
    await testApiEndpoint(url);
    setTestingUrl(null);
  };

  const togglePayload = (i) => {
    setExpandedPayloads(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      {/* Network Traffic */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg flex flex-col">
        <div className="px-4 pt-4 pb-2">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Network Traffic <span className="text-neutral-600 normal-case">({filteredApis.length})</span>
          </h3>
          <p className="text-[11px] text-neutral-600 mt-0.5">XHR & Fetch requests from Playwright.</p>
        </div>

        {filteredApis.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-10">
            <p className="text-xs text-neutral-600">No API traffic detected.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-800 overflow-y-auto max-h-[500px]">
            {filteredApis.map((api, i) => {
              const statusNum = parseInt(api.status);
              const statusColor = isNaN(statusNum) ? 'text-amber-400'
                : statusNum >= 400 ? 'text-red-400' : 'text-emerald-400';

              return (
                <div key={i} className="px-4 py-3 space-y-1.5 hover:bg-neutral-800/30 transition-colors">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="font-semibold text-blue-400">{api.method || 'GET'}</span>
                    <span className={`font-semibold ${statusColor}`}>{api.status}</span>
                    {api.resourceType && <span className="text-neutral-600">{api.resourceType}</span>}
                    {api.isThirdParty && <span className="text-neutral-600 bg-neutral-800 px-1.5 py-0.5 rounded text-[9px]">3rd party</span>}
                  </div>
                  <div className="font-mono text-xs text-neutral-400 break-all select-all leading-relaxed">
                    {api.url}
                  </div>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button onClick={() => { navigator.clipboard.writeText(api.url); toast.success('Copied'); }}
                      className="px-2 py-0.5 text-[10px] text-neutral-500 hover:text-white hover:bg-neutral-800 rounded transition-colors flex items-center gap-1 cursor-pointer">
                      <FiCopy className="w-2.5 h-2.5" /> Copy
                    </button>
                    <a href={api.url} target="_blank" rel="noreferrer"
                      className="px-2 py-0.5 text-[10px] text-neutral-500 hover:text-white hover:bg-neutral-800 rounded transition-colors flex items-center gap-1">
                      <FiExternalLink className="w-2.5 h-2.5" /> Open
                    </a>
                    <button onClick={() => handleTest(api.url)} disabled={testingUrl === api.url}
                      className="ml-auto px-2 py-0.5 text-[10px] text-blue-400 hover:bg-blue-500/10 rounded transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40">
                      {testingUrl === api.url ? (
                        <><div className="w-2.5 h-2.5 border border-blue-400/30 border-t-blue-400 rounded-full animate-spin"></div> Testing</>
                      ) : (
                        <><FiPlay className="w-2.5 h-2.5" /> Test</>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* JSON Payloads */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg flex flex-col">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            JSON Payloads <span className="text-neutral-600 normal-case">({jsonList.length})</span>
          </h3>
          <button
            onClick={() => { navigator.clipboard.writeText(JSON.stringify(jsonList, null, 2)); toast.success('Copied'); }}
            className="px-2 py-1 text-[10px] text-neutral-500 hover:text-white hover:bg-neutral-800 rounded transition-colors flex items-center gap-1 cursor-pointer"
          >
            <FiCopy className="w-2.5 h-2.5" /> Copy All
          </button>
        </div>

        {jsonList.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-10">
            <p className="text-xs text-neutral-600">No JSON payloads captured.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-800 overflow-y-auto max-h-[500px]">
            {jsonList.map((item, i) => (
              <div key={i}>
                <button
                  onClick={() => togglePayload(i)}
                  className="w-full px-4 py-2.5 flex items-center gap-2 text-left cursor-pointer hover:bg-neutral-800/30 transition-colors"
                >
                  {expandedPayloads.has(i) ? <FiChevronDown className="w-3 h-3 text-neutral-600" /> : <FiChevronRight className="w-3 h-3 text-neutral-600" />}
                  <span className="font-mono text-xs text-neutral-300 truncate">{item.id || `Payload ${i+1}`}</span>
                  <span className="text-[10px] text-neutral-600 truncate">{item.type}</span>
                  {item.sourceUrl && (
                    <span className="ml-auto text-[10px] text-neutral-700 font-mono truncate max-w-[120px]">
                      {(() => { try { return new URL(item.sourceUrl).pathname; } catch { return ''; } })()}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {expandedPayloads.has(i) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <pre className="px-4 py-3 bg-[#0a0a0b] font-mono text-[11px] text-neutral-500 overflow-auto max-h-[250px] leading-relaxed border-t border-neutral-800">
                        {item.rawText || JSON.stringify(item.data, null, 2)}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
