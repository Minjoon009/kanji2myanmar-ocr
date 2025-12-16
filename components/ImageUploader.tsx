import React, { useRef, useState, useEffect } from 'react';
import Button from './Button';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  selectedFile: File | null;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, selectedFile, isLoading }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageSelect(e.target.files[0]);
    }
  };

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = '';
    // We pass a "dummy" null action implicitly by parent handling, but here we just reset UI locally if needed
    // Actually, we should expose a clear handler, but simply triggering the input again works for UX.
    // For this strict implementation, we'll just allow re-upload.
  };

  return (
    <div className="w-full space-y-4">
      <div className="relative">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Upload Image containing Japanese text
        </label>
        
        {!previewUrl ? (
          <div 
            className="border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer"
            onClick={() => !isLoading && inputRef.current?.click()}
          >
            <div className="bg-indigo-50 p-3 rounded-full mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-sm text-slate-900 font-medium">Click to upload an image</p>
            <p className="text-xs text-slate-500 mt-1">JPG, PNG supported</p>
          </div>
        ) : (
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="w-full h-64 object-contain mx-auto"
            />
            <div className="absolute top-2 right-2 flex space-x-2">
               <button 
                onClick={() => !isLoading && inputRef.current?.click()}
                className="bg-white/90 hover:bg-white text-slate-700 p-2 rounded-lg shadow-sm backdrop-blur-sm text-xs font-medium border border-slate-200"
                disabled={isLoading}
               >
                 Change
               </button>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
          disabled={isLoading}
        />
      </div>
    </div>
  );
};

export default ImageUploader;