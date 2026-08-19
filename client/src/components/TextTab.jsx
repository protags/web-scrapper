import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiCopy } from 'react-icons/fi';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const TAG_COLORS = {
  heading: 'text-purple-400',
  paragraph: 'text-neutral-500',
  list: 'text-amber-400',
  table: 'text-emerald-400'
};

export default function TextTab() {
  const { scrapedData, searchQuery } = useScraperStore();
  if (!scrapedData) return null;

  const { data: { text: textList } } = scrapedData;

  const filtered = textList.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return item.content?.toLowerCase().includes(q) || item.type?.toLowerCase().includes(q);
  });

  const handleCopyAll = () => {
    navigator.clipboard.writeText(textList.map(t => t.content).join('\n\n'));
    toast.success('All text copied');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Text Blocks <span className="text-neutral-600 normal-case">({filtered.length})</span>
        </h3>
        <button
          onClick={handleCopyAll}
          className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-500 hover:text-white border border-neutral-800 rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <FiCopy className="w-3 h-3" />
          Copy All
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-10 text-center text-xs text-neutral-600">
          No text elements match your filter.
        </div>
      ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg divide-y divide-neutral-800">
          {filtered.map((item, i) => (
            <div key={i} className="px-4 py-3 flex items-start gap-3 group hover:bg-neutral-800/30 transition-colors">
              <code className={`text-[10px] font-mono font-medium mt-0.5 shrink-0 w-16 ${TAG_COLORS[item.type] || TAG_COLORS.paragraph}`}>
                {item.level || item.type.toUpperCase()}
              </code>
              <p className="text-neutral-300 text-xs leading-relaxed flex-1">{item.content}</p>
              <button
                onClick={() => { navigator.clipboard.writeText(item.content); toast.success('Copied'); }}
                className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-neutral-700 text-neutral-500 hover:text-white transition-all cursor-pointer shrink-0"
              >
                <FiCopy className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
