import React from 'react';
import { useScraperStore } from '../store/useScraperStore';
import { FiDownload, FiFileText, FiCode, FiFile } from 'react-icons/fi';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ExportTab() {
  const { scrapedData } = useScraperStore();
  if (!scrapedData) return null;

  const download = (content, name, type) => {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    toast.success(`Downloaded ${name}`);
  };

  const exporters = {
    json: () => download(JSON.stringify(scrapedData, null, 2), 'scraped_data.json', 'application/json'),
    csv: () => {
      let csv = 'Category,Type,Content\n';
      scrapedData.data.text.forEach(t => csv += `"Text","${t.type}","${(t.content||'').replace(/"/g,'""')}"\n`);
      scrapedData.data.openApis.forEach(a => csv += `"API","${a.method||'GET'}","${a.url}"\n`);
      scrapedData.data.images.forEach(i => csv += `"Image","${i.type}","${i.url}"\n`);
      download(csv, 'scraped_data.csv', 'text/csv');
    },
    md: () => {
      let md = `# ${scrapedData.data.metadata.title}\n\n**URL:** ${scrapedData.url}\n**Speed:** ${scrapedData.responseTimeMs}ms\n\n`;
      md += `## Text\n`;
      scrapedData.data.text.forEach(t => md += `- **[${t.type.toUpperCase()}]** ${t.content}\n`);
      md += `\n## APIs\n`;
      scrapedData.data.openApis.forEach(a => md += `- \`${a.url}\`\n`);
      md += `\n## Images\n`;
      scrapedData.data.images.forEach(i => md += `- ![${i.alt}](${i.url})\n`);
      download(md, 'scraped_report.md', 'text/markdown');
    }
  };

  const formats = [
    { id: 'json', label: 'JSON', desc: 'Full structured data with metadata, text, APIs, and images.', icon: FiCode, ext: '.json' },
    { id: 'csv', label: 'CSV', desc: 'Tabular format for spreadsheets and data pipelines.', icon: FiFileText, ext: '.csv' },
    { id: 'md', label: 'Markdown', desc: 'Formatted report for GitHub, Notion, and documentation.', icon: FiFile, ext: '.md' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Export Data</h3>
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg divide-y divide-neutral-800">
        {formats.map(f => {
          const Icon = f.icon;
          return (
            <div key={f.id} className="px-4 py-3.5 flex items-center gap-4 hover:bg-neutral-800/30 transition-colors">
              <Icon className="w-4 h-4 text-neutral-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-neutral-200">{f.label}</span>
                  <code className="text-[10px] text-neutral-600 bg-neutral-800 px-1.5 py-0.5 rounded">{f.ext}</code>
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">{f.desc}</p>
              </div>
              <button
                onClick={exporters[f.id]}
                className="px-3.5 py-1.5 bg-white hover:bg-neutral-200 text-black rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <FiDownload className="w-3 h-3" />
                Download
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
