import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (base64: string) => void;
  label: string;
  subLabel?: string;
  active?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, label, subLabel, active }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setErrorMessage(null);
    
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Invalid file type. Please upload PNG, JPG, or GIF.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      onFileSelect(result);
    };
    reader.readAsDataURL(file);
    
    // Reset input so the same file can be selected again if needed
    if (inputRef.current) inputRef.current.value = '';
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setErrorMessage(null);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`
        relative group cursor-pointer border-2 border-dashed rounded-2xl p-8 sm:p-12 transition-all duration-500 ease-out
        flex flex-col items-center justify-center text-center min-h-[320px]
        active:scale-[0.99] overflow-hidden
        ${errorMessage
          ? 'border-red-500/50 bg-red-500/5 ring-4 ring-red-500/10'
          : active 
            ? 'border-indigo-500/50 bg-indigo-500/5 ring-4 ring-indigo-500/10' 
            : isDragging 
              ? 'border-indigo-400 bg-slate-800/80 scale-[1.02] shadow-2xl shadow-indigo-500/20' 
              : 'border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800/30'
        }
      `}
    >
      {/* Background Scanline Effect on Hover */}
      {!errorMessage && !isDragging && (
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 translate-y-[-100%] group-hover:translate-y-[100%] transition-transform duration-1000 pointer-events-none"></div>
      )}

      <input
        type="file"
        ref={inputRef}
        onChange={(e) => e.target.files && e.target.files[0] && handleFile(e.target.files[0])}
        className="hidden"
        accept="image/png, image/jpeg, image/gif"
      />
      
      <div className={`
        p-6 rounded-2xl mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-xl
        ${errorMessage
           ? 'bg-red-500/20 text-red-400 shadow-red-500/10'
           : active 
             ? 'bg-indigo-500/20 text-indigo-400 shadow-indigo-500/10' 
             : 'bg-slate-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-indigo-500/30'}
      `}>
        {errorMessage ? <AlertCircle className="w-12 h-12" /> : active ? <ImageIcon className="w-12 h-12" /> : <Upload className="w-12 h-12" />}
      </div>
      
      <div className="space-y-3 relative z-10">
        <p className={`font-bold text-xl sm:text-2xl transition-colors ${errorMessage ? 'text-red-300' : active ? 'text-indigo-300' : 'text-slate-200 group-hover:text-white'}`}>
          {errorMessage || (active ? 'Change Image' : label)}
        </p>
        
        {!errorMessage && subLabel && (
          <p className="text-sm font-medium text-slate-500 group-hover:text-indigo-200/70 transition-colors">
            {subLabel}
          </p>
        )}
      </div>

      <div className={`mt-8 px-5 py-2.5 rounded-full text-xs font-bold tracking-wide uppercase border transition-all duration-300 ${
        errorMessage 
         ? 'hidden'
         : 'border-slate-800 bg-slate-900/50 text-slate-500 group-hover:border-indigo-500/30 group-hover:bg-indigo-500/10 group-hover:text-indigo-300'
      }`}>
        Max file size 10MB
      </div>
    </div>
  );
};