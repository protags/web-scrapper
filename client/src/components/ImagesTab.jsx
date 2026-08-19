import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiMaximize2 } from 'react-icons/fi';
import { motion } from 'framer-motion';

export default function ImagesTab() {
  const { scrapedData, searchQuery, setModalImage } = useScraperStore();
  if (!scrapedData) return null;

  const { data: { images } } = scrapedData;

  const filtered = images.filter(img => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return img.alt?.toLowerCase().includes(q) || img.url?.toLowerCase().includes(q);
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Images <span className="text-neutral-600 normal-case">({filtered.length})</span>
        </h3>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-12 text-center text-xs text-neutral-600">
          No images found.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {filtered.map((img, i) => {
            const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(img.url)}`;
            return (
              <div
                key={i}
                className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden group cursor-pointer hover:border-neutral-700 transition-colors"
                onClick={() => setModalImage(img.url)}
              >
                <div className="h-28 bg-[#0a0a0b] flex items-center justify-center p-2 relative">
                  <img
                    src={proxyUrl}
                    alt={img.alt || 'Asset'}
                    loading="lazy"
                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/180x120?text=N/A'; }}
                    className="max-w-full max-h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <FiMaximize2 className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="px-2.5 py-2 border-t border-neutral-800 text-[10px]">
                  <p className="text-neutral-400 truncate">{img.alt || 'Image'}</p>
                  <p className="text-neutral-600 font-mono mt-0.5">{img.width}×{img.height}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
