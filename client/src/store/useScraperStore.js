import { create } from 'zustand';
import axios from 'axios';
import toast from 'react-hot-toast';

export const useScraperStore = create((set, get) => ({
  targetUrl: '',
  scrapeMode: 'browser', // 'browser' or 'fast'
  extractOptions: {
    text: true,
    json: true,
    images: true
  },
  loading: false,
  error: null,
  scrapedData: null,
  activeTab: 'overview',
  searchQuery: '',
  modalImage: null,
  history: [],

  setTargetUrl: (url) => set({ targetUrl: url }),

  setScrapeMode: (mode) => set({ scrapeMode: mode }),

  toggleOption: (key) => set((state) => ({
    extractOptions: { ...state.extractOptions, [key]: !state.extractOptions[key] }
  })),

  setActiveTab: (tab) => set({ activeTab: tab }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setModalImage: (imgUrl) => set({ modalImage: imgUrl }),

  scrapeUrl: async (urlToScrape) => {
    const target = urlToScrape || get().targetUrl;
    if (!target) {
      toast.error('Please enter a target URL!');
      return;
    }

    set({ loading: true, error: null });
    const modeName = get().scrapeMode === 'browser' ? 'Real Browser Network Interceptor' : 'Fast Static Fetch';
    const toastId = toast.loading(`Launching Chrome (${modeName}) & capturing Network Tab APIs...`);

    try {
      const response = await axios.post('/api/scrape', {
        url: target,
        mode: get().scrapeMode,
        extractOptions: get().extractOptions
      });

      if (response.data && response.data.success) {
        set((state) => ({
          scrapedData: response.data,
          loading: false,
          error: null,
          history: [
            { url: response.data.url, title: response.data.data.metadata.title, timestamp: new Date().toLocaleTimeString() },
            ...state.history.filter((h) => h.url !== response.data.url).slice(0, 4)
          ]
        }));
        toast.success(`Successfully captured ${response.data.summary.apiCount} Network Tab APIs!`, { id: toastId });
      } else {
        throw new Error(response.data.error || 'Scraping failed');
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Scraping request failed';
      set({ error: msg, loading: false });
      toast.error(msg, { id: toastId });
    }
  },

  testApiEndpoint: async (endpointUrl) => {
    const toastId = toast.loading(`Testing API endpoint...`);
    try {
      const res = await axios.post('/api/test-endpoint', { endpointUrl });
      if (res.data.success) {
        toast.success(`Status: ${res.data.status} (${res.data.timeMs}ms)`, { id: toastId });
        return res.data;
      } else {
        throw new Error(res.data.error || 'API test failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || err.message, { id: toastId });
      return null;
    }
  }
}));
