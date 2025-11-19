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
        relative group cursor-pointer border-2 border-dashed rounded-3xl p-8 sm:p-16 transition-all duration-500 ease-out
        flex flex-col items-center justify-center text-center min-h-[340px]
        active:scale-[0.99] overflow-hidden backdrop-blur-md
        ${errorMessage
          ? 'border-red-500/40 bg-red-500/5 ring-4 ring-red-500/10'
          : active 
            ? 'border-indigo-500/60 bg-indigo-500/10 ring-4 ring-indigo-500/20 scale-[1.01]' 
            : isDragging 
              ? 'border-indigo-400 bg-indigo-500/10 scale-[1.02] shadow-2xl shadow-indigo-500/20 ring-4 ring-indigo-500/20' 
              : 'border-slate-800 bg-slate-900/50 hover:border-indigo-500/40 hover:bg-slate-900/80 hover:shadow-2xl hover:shadow-black/40'
        }
      `}
    >
      {/* Animated Grid Background on Hover/Drag */}
      <div className={`absolute inset-0 bg-grid-white bg-[size:30px_30px] opacity-0 transition-opacity duration-700 pointer-events-none ${isDragging || !errorMessage ? 'group-hover:opacity-10' : ''}`}></div>
      
      <input
        type="file"
        ref={inputRef}
        onChange={(e) => e.target.files && e.target.files[0] && handleFile(e.target.files[0])}
        className="hidden"
        accept="image/png, image/jpeg, image/gif"
      />
      
      <div className={`
        relative w-20 h-20 rounded-2xl mb-8 flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:-rotate-3 shadow-lg
        ${errorMessage
           ? 'bg-red-500/20 text-red-400 shadow-red-500/10'
           : active || isDragging
             ? 'bg-indigo-500 text-white shadow-indigo-500/40' 
             : 'bg-slate-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-indigo-500/30'}
      `}>
        {errorMessage ? <AlertCircle className="w-10 h-10" /> : active ? <ImageIcon className="w-10 h-10" /> : <Upload className="w-10 h-10" />}
        
        {/* Pulse Ring */}
        {!errorMessage && (
            <div className="absolute inset-0 rounded-2xl bg-indigo-500 opacity-0 group-hover:animate-ping pointer-events-none"></div>
        )}
      </div>
      
      <div className="space-y-3 relative z-10 max-w-sm">
        <p className={`font-display font-bold text-2xl sm:text-3xl transition-colors tracking-tight ${errorMessage ? 'text-red-300' : active ? 'text-indigo-300' : 'text-slate-200 group-hover:text-white'}`}>
          {errorMessage || (active ? 'Asset Selected' : label)}
        </p>
        
        {!errorMessage && subLabel && (
          <p className="text-base font-medium text-slate-500 group-hover:text-indigo-200/80 transition-colors">
            {subLabel}
          </p>
        )}
      </div>

      <div className={`mt-10 px-5 py-2.5 rounded-full text-xs font-bold tracking-wide uppercase border transition-all duration-300 font-display ${
        errorMessage 
         ? 'hidden'
         : 'border-slate-800 bg-slate-900/80 text-slate-500 group-hover:border-indigo-500/30 group-hover:bg-indigo-500/10 group-hover:text-indigo-300'
      }`}>
        Max file size 10MB
      </div>
    </div>
  );
};