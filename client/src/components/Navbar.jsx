import React from 'react';
import { FiTerminal } from 'react-icons/fi';

export default function Navbar() {
  return (
    <header className="flex items-center justify-between py-3 mb-4 border-b border-neutral-800/50">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md bg-white flex items-center justify-center">
          <FiTerminal className="w-4 h-4 text-black" />
        </div>
        <span className="text-sm font-semibold text-neutral-100 tracking-tight">OmniScrape</span>
      </div>

      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>Ready</span>
        </div>
        <span className="text-neutral-700">|</span>
        <span>Playwright</span>
      </div>
    </header>
  );
}
