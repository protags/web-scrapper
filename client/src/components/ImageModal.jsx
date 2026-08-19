import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiX } from 'react-icons/fi';
import { AnimatePresence, motion } from 'framer-motion';

export default function ImageModal() {
  const { modalImage, setModalImage } = useScraperStore();

  return (
    <AnimatePresence>
      {modalImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-8"
          onClick={() => setModalImage(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh] w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setModalImage(null)}
              className="absolute -top-3 -right-3 z-10 w-7 h-7 rounded-full bg-neutral-800 border border-neutral-700 text-white flex items-center justify-center hover:bg-neutral-700 transition-colors cursor-pointer"
            >
              <FiX className="w-3.5 h-3.5" />
            </button>
            <img
              src={`/api/proxy-image?url=${encodeURIComponent(modalImage)}`}
              alt="Preview"
              className="w-full h-full object-contain rounded-lg"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/600x400?text=Preview+Unavailable'; }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
