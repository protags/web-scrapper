import React from 'react';
import { Toaster } from 'react-hot-toast';
import { useScraperStore } from './store/useScraperStore';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import HeroInput from './components/HeroInput';
import MetricsGrid from './components/MetricsGrid';
import TabNavigation from './components/TabNavigation';
import OverviewTab from './components/OverviewTab';
import TextTab from './components/TextTab';
import JsonTab from './components/JsonTab';
import ImagesTab from './components/ImagesTab';
import ExportTab from './components/ExportTab';
import ImageModal from './components/ImageModal';

export default function App() {
  const { activeTab, scrapedData } = useScraperStore();

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return <OverviewTab key="overview" />;
      case 'text': return <TextTab key="text" />;
      case 'json': return <JsonTab key="json" />;
      case 'images': return <ImagesTab key="images" />;
      case 'export': return <ExportTab key="export" />;
      default: return <OverviewTab key="overview" />;
    }
  };

  return (
    <div className="min-h-screen text-neutral-200 flex flex-col">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#18181b',
            color: '#e4e4e7',
            border: '1px solid #27272a',
            fontSize: '13px',
            borderRadius: '8px',
          }
        }}
      />

      <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-5 flex flex-col flex-1">
        <Navbar />
        <HeroInput />

        {scrapedData && (
          <main className="mt-4 flex-1 animate-fadeIn">
            <MetricsGrid />
            <TabNavigation />
            <div className="mt-4">
              <AnimatePresence mode="wait">
                {renderTab()}
              </AnimatePresence>
            </div>
          </main>
        )}

        <ImageModal />

        <footer className="mt-auto pt-8 pb-5 border-t border-neutral-800/50 text-center">
          <p className="text-xs text-neutral-600">
            OmniScrape &copy; 2026 &middot; protag
          </p>
        </footer>
      </div>
    </div>
  );
}
