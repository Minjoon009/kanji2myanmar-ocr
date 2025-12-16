import React from 'react';
import Button from './Button';

interface ResultDisplayProps {
  csvContent: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ csvContent }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(csvContent);
    alert('Copied to clipboard!');
  };

  const handleDownload = () => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'kanji_translation.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full space-y-3 animation-fade-in">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">
          Generated CSV Output
        </label>
        <div className="flex space-x-2">
           <Button variant="secondary" onClick={handleCopy} className="!py-1.5 !px-3 !text-xs">
            Copy Text
          </Button>
          <Button variant="outline" onClick={handleDownload} className="!py-1.5 !px-3 !text-xs">
            Download .csv
          </Button>
        </div>
      </div>
      
      <div className="relative">
        <textarea
          readOnly
          value={csvContent}
          className="w-full h-64 p-4 text-sm font-mono bg-slate-50 border border-slate-300 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-jp"
        />
        <div className="absolute bottom-4 right-4 text-xs text-slate-400 bg-white/80 px-2 py-1 rounded backdrop-blur">
          Read-only
        </div>
      </div>
      
      <p className="text-xs text-slate-500">
        Format: "Kanji","Hiragana - Myanmar Translation"
      </p>
    </div>
  );
};

export default ResultDisplay;