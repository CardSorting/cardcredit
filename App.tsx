import React, { useState, useEffect, useRef, MouseEvent } from 'react';
import { Wand2, AlertCircle, Download, RefreshCw, ArrowLeft, Check, Sparkles, Zap, Layers, Cpu, Share2 } from 'lucide-react';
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
  
  // Tilt State
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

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
    setStep(2);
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
    setTilt({ x: 0, y: 0 });
  };

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Calculate rotation values (max 15 degrees)
    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const steps = [
    { num: 1, label: "Upload Asset" },
    { num: 2, label: "Processing" },
    { num: 3, label: "Final Output" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col overflow-x-hidden relative">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-slate-950">
        <div className="absolute inset-0 bg-grid-white bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed" />
        <div className="absolute top-[20%] left-[50%] -translate-x-1/2 w-[40vw] h-[40vw] bg-cyan-600/5 rounded-full blur-[100px] animate-pulse-slow" />
      </div>

      {/* Header */}
      <header className="border-b border-slate-800/40 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={handleReset}>
            <div className="relative p-2.5 rounded-xl bg-slate-900 shadow-lg overflow-hidden group-hover:scale-105 transition-transform duration-300 border border-slate-800 group-hover:border-indigo-500/50">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <Wand2 className="w-5 h-5 text-indigo-400 relative z-10" />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-white">
              Nano <span className="text-indigo-400">Designer</span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-medium px-3 py-1.5 rounded-full bg-slate-900/50 border border-slate-800/50 backdrop-blur-sm shadow-sm hover:border-slate-700 transition-colors">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="font-mono">SYSTEM ONLINE</span>
            <span className="text-slate-600 mx-1">|</span>
            <span className="text-indigo-400 font-mono">GEMINI 2.5 FLASH</span>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-start py-8 sm:py-12 px-4 sm:px-6 relative z-10">
        <div className="w-full max-w-3xl mx-auto">
          
          {/* Progress Stepper */}
          <div className="mb-16">
            <div className="flex items-center justify-between relative px-4 sm:px-12">
              {/* Connecting Lines */}
              <div className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-[2px] bg-slate-800/80 -z-10"></div>
              <div 
                className="absolute left-12 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 rounded-full -z-10 transition-all duration-700 ease-out"
                style={{ width: `calc(${((step - 1) / 2) * 100}% - 6rem)` }}
              >
                 <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
              </div>
              
              {steps.map((s) => {
                const isActive = step === s.num;
                const isCompleted = step > s.num;
                return (
                  <div key={s.num} className="flex flex-col items-center gap-4 relative z-10">
                    <div 
                      className={`
                        w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500
                        font-display font-bold text-sm sm:text-base
                        ${isActive 
                          ? 'border-indigo-500 bg-slate-950 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.4)] scale-110 ring-4 ring-indigo-500/10' 
                          : isCompleted 
                            ? 'border-indigo-500 bg-indigo-600 text-white shadow-lg scale-100' 
                            : 'border-slate-800 bg-slate-900 text-slate-600 scale-100'
                        }
                      `}
                    >
                      {isCompleted ? <Check className="w-5 h-5 sm:w-6 sm:h-6" /> : s.num}
                    </div>
                    <span className={`
                      absolute -bottom-8 whitespace-nowrap text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 font-display
                      ${isActive ? 'text-indigo-300 opacity-100 translate-y-0' : isCompleted ? 'text-slate-500 opacity-100' : 'text-slate-700 opacity-60'}
                    `}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 backdrop-blur-xl rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-2 duration-300 ring-1 ring-red-500/10">
              <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h4 className="text-red-200 font-bold font-display text-sm uppercase tracking-wide mb-1">System Alert</h4>
                <p className="text-red-300/80 text-sm leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6">
                  <Sparkles className="w-3 h-3" />
                  AI Design Engine
                </div>
                <h2 className="text-4xl sm:text-6xl font-bold text-white mb-6 tracking-tight font-display">
                  Design Your <br className="sm:hidden"/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-indigo-400 animate-shimmer bg-[length:200%_auto]">
                    Nano Card
                  </span>
                </h2>
                <p className="text-slate-400 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
                  Upload a digital asset. Our neural engine will fuse it into the Nano architecture seamlessly.
                </p>
              </div>
              
              <div className="transform transition-all duration-500 hover:translate-y-[-4px]">
                <FileUploader 
                  onFileSelect={handleOverlayImageUpload} 
                  label="Initialize Upload" 
                  subLabel="Supports PNG, JPG, GIF formats"
                />
              </div>
              
              <div className="mt-12 flex justify-center gap-8 sm:gap-12 opacity-50 hover:opacity-80 transition-opacity duration-300">
                <div className="flex flex-col items-center gap-2 text-slate-500">
                   <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                      <Layers className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Smart Layering</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-slate-500">
                   <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                      <Cpu className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Neural Blend</span>
                </div>
                <div className="flex flex-col items-center gap-2 text-slate-500">
                   <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
                      <Zap className="w-5 h-5" />
                   </div>
                   <span className="text-[10px] uppercase tracking-widest font-bold">Fast Render</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preview & Generate */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight font-display">
                  {isGenerating ? "Synthesizing Design" : "Ready to Fabricate"}
                </h2>
                <p className="text-slate-400 text-base leading-relaxed max-w-lg mx-auto">
                  {isGenerating 
                    ? "The neural network is calculating light, shadow, and geometry." 
                    : "Confirm your asset alignment before initiating the generation sequence."}
                </p>
              </div>

              <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 rounded-3xl p-3 sm:p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5 relative overflow-hidden">
                
                <div className="relative w-full aspect-video bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden group mb-8 ring-1 ring-white/5">
                   {/* Holographic Grid Background */}
                   <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 opacity-60"></div>
                   <div className="absolute inset-0 opacity-20 bg-grid-white bg-[size:40px_40px]"></div>
                   
                   {/* Content */}
                   <div className={`relative z-10 w-full h-full flex flex-col items-center justify-center gap-4 transition-all duration-700 ${isGenerating ? 'opacity-20 blur-md scale-95' : 'opacity-100 scale-100'}`}>
                      <div className="w-32 h-32 sm:w-48 sm:h-48 relative transition-transform duration-500">
                         <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
                         <img src={overlayImage || ''} alt="Overlay Preview" className="w-full h-full object-contain relative z-10 drop-shadow-2xl" />
                      </div>
                      <div className="px-4 py-1.5 rounded-full bg-indigo-950/30 border border-indigo-500/30 text-indigo-300 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></div>
                        Asset Loaded
                      </div>
                   </div>

                   {/* Sci-Fi Loading Overlay */}
                   {isGenerating && (
                     <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl flex items-center justify-center">
                        {/* Scanning Beam */}
                        <div className="absolute left-0 right-0 animate-scan z-10 h-64 -translate-y-full pointer-events-none opacity-50">
                           <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-indigo-500/20 to-transparent"></div>
                           <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_30px_rgba(99,102,241,1)]"></div>
                        </div>

                        {/* Center HUD */}
                        <div className="bg-slate-950/80 p-8 sm:p-10 rounded-2xl border border-slate-700/50 shadow-2xl backdrop-blur-md flex flex-col items-center relative overflow-hidden min-w-[300px]">
                            {/* Rotating Rings */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                                <div className="w-[140%] h-[140%] border border-dashed border-indigo-500 rounded-full animate-spin-slow"></div>
                                <div className="w-[110%] h-[110%] border border-dotted border-fuchsia-500 rounded-full animate-spin-reverse absolute"></div>
                            </div>

                            <div className="relative z-10 flex flex-col items-center">
                                <div className="relative w-16 h-16 mb-6">
                                    <div className="absolute inset-0 bg-indigo-500/30 rounded-full blur-xl animate-pulse"></div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-white mb-2 text-center tracking-tight font-display">
                                    {loadingMessage}
                                </h3>
                                
                                <div className="flex gap-1 mt-2">
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                                </div>
                            </div>
                        </div>
                     </div>
                   )}
                </div>

                 {/* Action Buttons */}
                 {!isGenerating && (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => setStep(1)}
                      disabled={isGenerating}
                      className="flex-1 py-4 px-6 rounded-xl border border-slate-700 bg-slate-800/30 text-slate-300 font-medium hover:bg-slate-800 hover:text-white hover:border-slate-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 backdrop-blur-sm font-display tracking-wide"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      Change Asset
                    </button>
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating || isTemplateLoading}
                      className={`flex-[2] py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-lg transition-all active:scale-[0.98] duration-300 relative overflow-hidden group font-display tracking-wide ${
                        isGenerating || isTemplateLoading
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:bg-indigo-500 hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] hover:scale-[1.01]'
                      }`}
                    >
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
                 )}
              </div>
            </div>
          )}

          {/* Step 3: Result (3D Tilt Card) */}
          {step === 3 && generatedImage && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 w-full">
               <div className="text-center mb-10">
                <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight font-display">
                  Fabrication <span className="text-indigo-400">Complete</span>
                </h2>
                <p className="text-slate-400 text-base sm:text-lg">Your unique Nano Card has been forged.</p>
              </div>

              {/* 3D Tilt Container */}
              <div className="perspective-1000 w-full max-w-xl mx-auto mb-12 relative flex justify-center">
                 <div 
                    ref={cardRef}
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                    className="relative w-full group cursor-crosshair preserve-3d transition-transform duration-200 ease-out"
                    style={{ 
                        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                    }}
                 >
                    {/* Ambient Glow Behind */}
                    <div 
                        className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-fuchsia-600 rounded-2xl blur-3xl opacity-40 transition-opacity duration-500 group-hover:opacity-60 translate-z-[-20px]"
                    ></div>
                    
                    {/* The Card */}
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-slate-800 bg-slate-900">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20 pointer-events-none"></div>
                        
                        <img src={generatedImage} alt="Final Result" className="w-full h-auto animate-zoom-in relative z-10" />
                        
                        {/* Specular Highlight Layer */}
                        <div 
                            className="absolute inset-0 pointer-events-none z-30 mix-blend-overlay opacity-0 group-hover:opacity-50 transition-opacity duration-300"
                            style={{
                                background: `radial-gradient(circle at ${50 - tilt.y * 2}% ${50 - tilt.x * 2}%, rgba(255,255,255,0.4) 0%, transparent 60%)`
                            }}
                        ></div>

                        {/* Initial Shine Animation */}
                        <div className="absolute inset-0 animate-[shimmer_2.5s_ease-in-out] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none z-20" style={{backgroundSize: '200% 100%'}}></div>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
                <button
                  onClick={handleReset}
                  className="flex-1 py-3.5 px-6 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-300 font-medium hover:bg-slate-800 hover:text-white hover:border-slate-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2 backdrop-blur-sm font-display tracking-wide"
                >
                  <RefreshCw className="w-5 h-5" />
                  Start New Design
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3.5 px-6 bg-white text-slate-950 rounded-xl font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:bg-indigo-50 hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden group font-display tracking-wide"
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-slate-200/50 to-transparent z-10"></div>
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