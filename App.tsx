import React, { useState, useEffect } from 'react';
import { Wand2, AlertCircle, Download, RefreshCw, ArrowLeft, Check, Sparkles, Zap, Layers } from 'lucide-react';
import { FileUploader } from './components/FileUploader';
import { generateEditedImage } from './services/gemini';

const DEFAULT_PROMPT = "add the second image on the first, keeping the color and background of the second image";
const TEMPLATE_URL = "https://f005.backblazeb2.com/file/printeregg/Screenshot+2025-11-17+at+10.01.39%E2%80%AFPM.png";

export default function App() {
  const [step, setStep] = useState<number>(1); // 1: Upload, 2: Generate, 3: Result
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [overlayImage, setOverlayImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isTemplateLoading, setIsTemplateLoading] = useState<boolean>(true);
  const [loadingMessage, setLoadingMessage] = useState<string>("Initializing...");

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        setIsTemplateLoading(true);
        const response = await fetch(TEMPLATE_URL);
        if (!response.ok) throw new Error("Failed to load template image");
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          setBaseImage(reader.result as string);
          setIsTemplateLoading(false);
        };
        reader.readAsDataURL(blob);
      } catch (err) {
        console.error(err);
        setError("Failed to load the template image. Please refresh the page.");
        setIsTemplateLoading(false);
      }
    };

    loadTemplate();
  }, []);

  useEffect(() => {
    if (isGenerating) {
      const phrases = [
        "Scanning design geometry...",
        "Identifying nano-structures...",
        "Synthesizing overlay pixels...",
        "Calibrating light & shadow...",
        "Applying final polish...",
        "Rendering nano-composite..."
      ];
      setLoadingMessage(phrases[0]);
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % phrases.length;
        setLoadingMessage(phrases[i]);
      }, 1800);
      return () => clearInterval(interval);
    }
  }, [isGenerating]);

  const handleOverlayImageUpload = (base64: string) => {
    setOverlayImage(base64);
    setError(null);
    setStep(2); // Auto-advance
  };

  const handleGenerate = async () => {
    if (!baseImage) {
      setError("Base template is not loaded. Please refresh the page.");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateEditedImage(baseImage, overlayImage, DEFAULT_PROMPT);
      setGeneratedImage(result);
      setStep(3);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `nano-card-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setStep(1);
    setOverlayImage(null);
    setGeneratedImage(null);
    setError(null);
  };

  const steps = [
    { num: 1, label: "Upload Asset" },
    { num: 2, label: "Processing" },
    { num: 3, label: "Final Output" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 flex flex-col overflow-x-hidden relative">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed" />
        <div className="absolute top-[40%] left-[40%] w-[40vw] h-[40vw] bg-cyan-600/5 rounded-full blur-[100px] animate-pulse-slow" />
      </div>

      {/* Header */}
      <header className="border-b border-slate-800/40 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
            <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-105 group-hover:shadow-indigo-500/30 transition-all duration-300">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Nano <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Card Designer</span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-medium px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm">
            <Zap className="w-3 h-3 text-amber-400" />
            Powered by Gemini 2.5 Flash Image
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-start py-8 sm:py-12 px-4 sm:px-6 relative z-10">
        <div className="w-full max-w-2xl mx-auto">
          
          {/* Progress Stepper */}
          <div className="mb-12">
            <div className="flex items-center justify-between relative px-4">
              {/* Background Line */}
              <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800/80 rounded-full -z-10"></div>
              
              {/* Active Line */}
              <div 
                className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-indigo-600 to-fuchsia-600 rounded-full -z-10 transition-all duration-700 ease-in-out"
                style={{ width: `calc(${((step - 1) / 2) * 100}% - 2rem)` }}
              ></div>
              
              {steps.map((s) => {
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <div key={s.num} className="flex flex-col items-center gap-3 relative bg-slate-950 px-2">
                    <div 
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-xl ${
                        isActive 
                          ? 'border-indigo-500 bg-slate-900 text-indigo-400 shadow-indigo-500/30 scale-110 ring-4 ring-indigo-500/10' 
                          : isCompleted 
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-indigo-600/20' 
                            : 'border-slate-800 bg-slate-900 text-slate-700'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5 sm:w-6 sm:h-6" /> : <span className="font-bold text-sm sm:text-base font-mono">{s.num}</span>}
                    </div>
                    <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-colors duration-300 ${isActive || isCompleted ? 'text-indigo-300' : 'text-slate-800'}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-8 p-4 bg-red-950/20 border border-red-500/20 backdrop-blur-sm rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-2 duration-300 ring-1 ring-red-500/10">
              <div className="p-2 bg-red-500/10 rounded-full shrink-0">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h4 className="text-red-200 font-medium mb-1">System Error</h4>
                <p className="text-red-300/80 text-sm leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
                  Design Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">Nano Card</span>
                </h2>
                <p className="text-slate-400 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
                  Upload a logo, character, or texture. Our AI will seamlessly fuse it into the Nano architecture.
                </p>
              </div>
              
              <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800/60 rounded-3xl p-2 sm:p-8 shadow-2xl shadow-black/20 ring-1 ring-white/5 hover:ring-indigo-500/20 transition-all duration-500">
                <FileUploader 
                  onFileSelect={handleOverlayImageUpload} 
                  label="Initialize Upload" 
                  subLabel="Supports PNG, JPG, GIF formats"
                />
              </div>
              
              <div className="mt-8 flex justify-center gap-8 opacity-60">
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase tracking-wider">
                   <Layers className="w-4 h-4" />
                   <span>Smart Layering</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase tracking-wider">
                   <Sparkles className="w-4 h-4" />
                   <span>AI Blending</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preview & Generate */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
                  {isGenerating ? "Synthesizing Design..." : "Ready to Fabricate"}
                </h2>
                <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-lg mx-auto">
                  {isGenerating 
                    ? "Optimizing vectors and blending pixels onto the Nano surface." 
                    : "Review the asset alignment before initiating the generation sequence."}
                </p>
              </div>

              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/60 rounded-3xl p-2 sm:p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5 relative overflow-hidden">
                
                <div className="relative w-full aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden group mb-8 ring-1 ring-white/5">
                   {/* Holographic Grid Background */}
                   <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 opacity-60"></div>
                   <div className="absolute inset-0 opacity-20 bg-[linear-gradient(0deg,rgba(99,102,241,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                   
                   {/* Content - Blur if generating */}
                   <div className={`relative z-10 w-full h-full flex flex-col items-center justify-center gap-4 transition-all duration-700 ${isGenerating ? 'opacity-30 blur-lg scale-95' : 'opacity-100 scale-100'}`}>
                      <div className="w-32 h-32 sm:w-48 sm:h-48 relative group-hover:scale-105 transition-transform duration-500">
                         {/* Glow effect behind image */}
                         <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
                         <img src={overlayImage || ''} alt="Overlay Preview" className="w-full h-full object-contain relative z-10 drop-shadow-2xl" />
                         
                         {/* Decorative Corners */}
                         <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-500/50 rounded-tl-lg"></div>
                         <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-indigo-500/50 rounded-tr-lg"></div>
                         <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-indigo-500/50 rounded-bl-lg"></div>
                         <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-500/50 rounded-br-lg"></div>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-indigo-950/50 border border-indigo-500/30 text-indigo-300 text-xs font-mono uppercase tracking-widest">
                        Asset Loaded
                      </div>
                   </div>

                   {/* Advanced Loading Overlay */}
                   {isGenerating && (
                     <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl">
                        {/* Scanline */}
                        <div className="absolute left-0 right-0 animate-scan z-10 h-40 -translate-y-full pointer-events-none">
                           <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-indigo-500/10 to-transparent"></div>
                           <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_20px_rgba(99,102,241,0.8)]"></div>
                        </div>

                        {/* Backdrop */}
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[4px] transition-opacity duration-500"></div>

                        {/* Central HUD */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div className="relative">
                                {/* Orbital Rings */}
                                <div className="absolute inset-0 -m-8 rounded-full border border-dashed border-indigo-500/20 animate-spin-slow w-[calc(100%+4rem)] h-[calc(100%+4rem)]"></div>
                                <div className="absolute inset-0 -m-4 rounded-full border border-dotted border-fuchsia-500/20 animate-spin-reverse w-[calc(100%+2rem)] h-[calc(100%+2rem)]"></div>
                                
                                {/* Card Container */}
                                <div className="bg-slate-900/90 p-8 rounded-2xl border border-slate-700/50 shadow-2xl backdrop-blur-xl flex flex-col items-center relative overflow-hidden min-w-[280px]">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-fuchsia-500/5"></div>
                                    
                                    {/* Hexagon Loader */}
                                    <div className="relative w-16 h-16 mb-6">
                                        <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
                                        <div className="absolute inset-0 rounded-full border-4 border-slate-800/50"></div>
                                        <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-transparent border-b-fuchsia-500 border-l-transparent animate-spin"></div>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <Sparkles className="w-6 h-6 text-white animate-pulse" />
                                        </div>
                                    </div>

                                    {/* Dynamic Text */}
                                    <h3 className="text-lg font-bold text-white mb-2 text-center tracking-tight min-w-[200px]">
                                        {loadingMessage}
                                    </h3>
                                    <div className="h-1 w-16 bg-slate-800 rounded-full overflow-hidden mt-2">
                                        <div className="h-full bg-indigo-500 animate-shimmer" style={{ backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, transparent 0%, #6366f1 50%, transparent 100%)' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                     </div>
                   )}
                </div>

                 {/* Action Buttons */}
                 {!isGenerating ? (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => setStep(1)}
                      disabled={isGenerating}
                      className="flex-1 py-4 px-6 rounded-xl border border-slate-700 bg-slate-800/30 text-slate-300 font-semibold hover:bg-slate-800 hover:text-white hover:border-slate-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      Change Asset
                    </button>
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating || isTemplateLoading}
                      className={`flex-[2] py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-lg transition-all active:scale-[0.98] duration-300 relative overflow-hidden group ${
                        isGenerating || isTemplateLoading
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:scale-[1.02]'
                      }`}
                    >
                       {/* Shimmer effect overlay */}
                      {!isGenerating && !isTemplateLoading && (
                        <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                      )}
                      
                      <div className="relative z-20 flex items-center gap-2">
                        {isTemplateLoading ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            <span>Initializing Engine...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-5 h-5" />
                            <span>Generate Magic</span>
                          </>
                        )}
                      </div>
                    </button>
                  </div>
                 ) : (
                    <div className="h-14 flex items-center justify-center gap-3 text-slate-500 text-sm font-medium animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        AI Neural Network Active
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    </div>
                 )}
              </div>
            </div>
          )}

          {/* Step 3: Result */}
          {step === 3 && generatedImage && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 w-full">
               <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
                  Fabrication <span className="text-indigo-400">Complete</span>
                </h2>
                <p className="text-indigo-200/80 text-base sm:text-lg">Your unique Nano Card has been forged.</p>
              </div>

              <div className="relative w-full max-w-xl mx-auto mb-10 group">
                 {/* Ambient glow behind card */}
                 <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
                 
                 <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-slate-800 bg-slate-900">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>
                    <img src={generatedImage} alt="Final Result" className="w-full h-auto animate-zoom-in relative z-0" />
                    
                    {/* Shine effect on image load */}
                    <div className="absolute inset-0 animate-[shimmer_2s_ease-in-out] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" style={{backgroundSize: '200% 100%'}}></div>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
                <button
                  onClick={handleReset}
                  className="flex-1 py-3.5 px-6 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-300 font-medium hover:bg-slate-800 hover:text-white hover:border-slate-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2 backdrop-blur-sm"
                >
                  <RefreshCw className="w-5 h-5" />
                  Start New Design
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/50 transition-all active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                  <Download className="w-5 h-5 relative z-20" />
                  <span className="relative z-20">Download Asset</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}