import React, { useState } from 'react';
import { extractJapaneseToMyanmar } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import Button from './components/Button';
import { TranslationItem, LoadingState } from './types';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<LoadingState>('idle');
  const [csvResult, setCsvResult] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const formatToCSV = (items: TranslationItem[]): string => {
    // According to requirements: "Kanji","Hiragana - Myanmar Translation"
    return items.map(item => {
      // Escape double quotes if they exist in the content (standard CSV practice)
      const safeKanji = item.kanji.replace(/"/g, '""');
      const safeHiragana = item.hiragana.replace(/"/g, '""');
      const safeMyanmar = item.myanmar.replace(/"/g, '""');
      
      return `"${safeKanji}","${safeHiragana} - ${safeMyanmar}"`;
    }).join('\n');
  };

  const handleExtract = async () => {
    if (!selectedFile) return;

    setStatus('analyzing');
    setError(null);
    setCsvResult('');

    try {
      // 1. Call Gemini Service
      const items = await extractJapaneseToMyanmar(selectedFile);
      
      if (items.length === 0) {
        throw new Error("No Japanese Kanji text identified in the image.");
      }

      // 2. Format Result
      const formattedCSV = formatToCSV(items);
      setCsvResult(formattedCSV);
      setStatus('complete');

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during extraction.");
      setStatus('error');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setCsvResult('');
    setStatus('idle');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              訳
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Kanji<span className="text-indigo-600">2</span>Myanmar
            </h1>
          </div>
          <a href="#" className="text-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors">
            Documentation
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Input */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Input Image</h2>
              <p className="text-sm text-slate-500 mt-1">
                Upload a clear image containing Japanese text (Kanji) to begin.
              </p>
            </div>

            <ImageUploader 
              selectedFile={selectedFile} 
              onImageSelect={(file) => {
                setSelectedFile(file);
                setStatus('idle');
                setCsvResult('');
                setError(null);
              }}
              isLoading={status === 'analyzing'}
            />

            <div className="pt-2 border-t border-slate-100 flex gap-3">
              <Button 
                onClick={handleExtract} 
                disabled={!selectedFile || status === 'analyzing'}
                isLoading={status === 'analyzing'}
                className="flex-1"
              >
                Extract & Translate
              </Button>
              
              {selectedFile && (
                 <Button 
                   variant="secondary" 
                   onClick={handleReset}
                   disabled={status === 'analyzing'}
                 >
                   Reset
                 </Button>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700 text-sm">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
            )}
            
            {status === 'analyzing' && (
              <div className="text-xs text-center text-slate-400">
                <p>Analyzing image structure...</p>
                <p>Consulting dictionaries for accuracy...</p>
              </div>
            )}
          </section>

          {/* Right Column: Output */}
          <section className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6 transition-opacity duration-300 ${status === 'idle' && !csvResult ? 'opacity-75 grayscale' : 'opacity-100'}`}>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Extraction Results</h2>
              <p className="text-sm text-slate-500 mt-1">
                Output generated in CSV format.
              </p>
            </div>

            {csvResult ? (
              <ResultDisplay csvContent={csvResult} />
            ) : (
              <div className="h-64 rounded-xl bg-slate-50 border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-sm p-8 text-center">
                {status === 'analyzing' ? (
                  <div className="flex flex-col items-center gap-3">
                     <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                    Generating translations...
                  </div>
                ) : (
                  "Results will appear here after extraction"
                )}
              </div>
            )}
            
             {csvResult && (
                <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 text-xs text-yellow-800">
                  <strong>Note on Accuracy:</strong> While we use advanced AI to reference linguistic databases, please verify critical translations with a certified professional.
                </div>
             )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;