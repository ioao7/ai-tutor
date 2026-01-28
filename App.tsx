
import React, { useState, useEffect, useRef } from 'react';
import { Recorder } from './components/Recorder';
import { SlideViewer, LogoIoao } from './components/SlideViewer';
import { MacInstaller } from './components/MacInstaller';
import { RecapData } from './types';
import { processMeetingAudio, generateGraphic } from './services/geminiService';
// Added missing 'Target' icon import
import { BrainCircuit, Sparkles, CheckCircle, ArrowLeft, Download, FileText, Apple, Mail, HardDrive, AlertTriangle, RefreshCw, Upload, Cloud, FileVideo, Monitor, Loader2, User, Camera, ShieldCheck, Target } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

type LoadingStage = 'idle' | 'frames' | 'ai' | 'detecting' | 'graphics' | 'complete';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('idle');
  const [progress, setProgress] = useState(0);
  const [recap, setRecap] = useState<RecapData | null>(null);
  const [showInstaller, setShowInstaller] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewerRef = useRef<any>(null);

  useEffect(() => {
    const isInstalled = localStorage.getItem('mac-installed');
    if (!isInstalled) setShowInstaller(true);
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(blob);
    });
  };

  const captureFramesFromVideo = (videoBlob: Blob): Promise<string[]> => {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(videoBlob);
      const video = document.createElement('video');
      video.src = url;
      video.muted = true;
      const frames: string[] = [];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const totalDuration = video.duration || 60;
        // Aumentamos a 12 frames para mejor detección y material visual
        const intervals = 12;
        const times = Array.from({length: intervals}, (_, i) => (totalDuration / (intervals + 1)) * (i + 1));
        
        let current = 0;
        const captureNext = () => {
          if (current >= times.length) {
            video.pause();
            URL.revokeObjectURL(url);
            resolve(frames);
            return;
          }
          video.currentTime = times[current];
        };
        video.onseeked = () => {
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            frames.push(canvas.toDataURL('image/jpeg', 0.85));
          }
          current++;
          captureNext();
        };
        captureNext();
      };
    });
  };

  const exportToPDF = async () => {
    if (!recap || isExporting) return;
    setIsExporting(true);
    try {
      const printEl = viewerRef.current.getPrintElement();
      if (!printEl) throw new Error("No se pudo encontrar el elemento de impresión.");
      
      const slides = Array.from(printEl.children) as HTMLElement[];
      // Usamos dimensiones 2K para alta calidad de exportación
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [2560, 1440]
      });

      // Pequeño delay para asegurar que el DOM fuera de pantalla está listo
      await new Promise(resolve => setTimeout(resolve, 500));

      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        const canvas = await html2canvas(slide, {
          scale: 1, 
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#020617',
          width: 2560,
          height: 1440
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        if (i > 0) pdf.addPage([2560, 1440], 'landscape');
        pdf.addImage(imgData, 'JPEG', 0, 0, 2560, 1440);
      }

      const fileName = `${recap.student?.name || 'Alumno'}_Masterclass_IOAO_${new Date().getTime()}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Error al exportar PDF maestro. Por favor, intenta de nuevo.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleProcess = async (blob: Blob) => {
    setIsLoading(true);
    setError(null);
    setProgress(5);
    
    try {
      setLoadingStage('frames');
      setProgress(15);
      const screenshots = await captureFramesFromVideo(blob);
      
      setLoadingStage('ai');
      setProgress(35);
      const audioBase64 = await blobToBase64(blob);
      const data = await processMeetingAudio(audioBase64, screenshots);
      
      setLoadingStage('graphics');
      setProgress(65);
      // Generar gráficos IA de alta gama para los slides necesarios
      const graphicSlides = data.slides.filter(s => s.type === 'GENERATED_VISUAL' && s.imagePrompt);
      for (let i = 0; i < graphicSlides.length; i++) {
        const slide = graphicSlides[i];
        if (slide.imagePrompt) {
          slide.imageUrl = await generateGraphic(slide.imagePrompt);
          setProgress(65 + ((i + 1) / graphicSlides.length) * 30);
        }
      }
      
      setRecap(data);
      setProgress(100);
      setLoadingStage('complete');
      setTimeout(() => {
        setIsLoading(false);
        setLoadingStage('idle');
      }, 800);

    } catch (err: any) {
      console.error(err);
      setError("No pudimos generar tu Masterclass. Asegúrate de que el video tenga audio claro de Ioao.");
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProcess(file);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 pb-20 selection:bg-purple-500/30 overflow-x-hidden">
      {showInstaller && <MacInstaller onComplete={() => setShowInstaller(false)} />}
      
      <header className="bg-slate-950/40 backdrop-blur-3xl border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-10 h-28 flex items-center justify-between">
          <LogoIoao />
          <div className="flex items-center gap-8">
            {recap?.student && (
              <div className="flex items-center gap-4 bg-white/5 px-6 py-3 rounded-[2rem] border border-white/10 group hover:border-purple-500/30 transition-all">
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Alumno en Sesión</p>
                  <p className="text-lg font-black text-white">{recap.student.name}</p>
                </div>
                {recap.student.photoUrl && (
                  <div className="relative">
                    <div className="absolute inset-0 bg-purple-500 blur-md opacity-0 group-hover:opacity-40 transition-opacity"></div>
                    <img src={recap.student.photoUrl} className="w-14 h-14 rounded-2xl border-2 border-purple-500/40 object-cover relative z-10" alt="Student" />
                  </div>
                )}
              </div>
            )}
            {!recap && (
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">
                <ShieldCheck className="w-5 h-5 text-purple-600" /> Ioao Security Protocol
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-10 mt-20">
        {!recap && !isLoading && (
          <div className="grid lg:grid-cols-2 gap-32 items-center min-h-[65vh]">
            <div className="space-y-16 animate-in slide-in-from-left-16 duration-1000">
              <div className="space-y-10">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-[2rem] text-purple-400 text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl">
                   <Sparkles className="w-5 h-5" /> Ioao Masterclass System
                </div>
                <h2 className="text-[9.5rem] font-[1000] leading-[0.8] tracking-tighter italic text-white drop-shadow-2xl">
                  Enseña,<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-500">Acelera.</span>
                </h2>
                <p className="text-3xl text-slate-400 font-medium leading-[1.3] max-w-2xl">
                  Capturamos tu tutoría de Google Meet y nuestra IA <span className="text-white font-black italic">Nano Banana</span> genera automáticamente un PDF maestro de <span className="text-purple-500 font-black">15+ slides educativos</span> personalizados para el alumno.
                </p>
              </div>

              <div className="flex flex-wrap gap-8">
                 <button onClick={() => fileInputRef.current?.click()} className="group px-14 py-8 bg-white text-black rounded-[3rem] font-[1000] text-2xl hover:scale-105 transition-all shadow-[0_40px_100px_rgba(255,255,255,0.1)] flex items-center gap-5 active:scale-95">
                    <Upload className="w-8 h-8" /> Subir Tutoría .mp4
                 </button>
                 <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="video/*" className="hidden" />
                 <div className="flex flex-col justify-center text-[11px] text-slate-600 font-black uppercase tracking-widest max-w-[200px]">
                    Detección automática de alumno & Generación de gráficos incluida.
                 </div>
              </div>
            </div>
            <div className="relative animate-in zoom-in duration-1000">
              <div className="absolute -inset-10 bg-purple-600/10 blur-[100px] rounded-full"></div>
              <Recorder onRecordingComplete={handleProcess} />
            </div>
          </div>
        )}

        {isLoading && (
          <div className="max-w-3xl mx-auto py-40 space-y-20 animate-in zoom-in-95 duration-700">
            <div className="text-center space-y-6">
               <div className="inline-block animate-bounce mb-4">
                  <LogoIoao className="h-16" />
               </div>
               <h3 className="text-6xl font-[1000] italic uppercase tracking-tighter">Renderizando Masterclass</h3>
               <p className="text-slate-500 text-xl font-bold">Analizando {progress > 40 ? 'audio y rostros' : 'video'}... Creando material didáctico 4K.</p>
            </div>
            <div className="bg-slate-900/40 p-16 rounded-[5rem] border border-white/10 shadow-[0_0_120px_rgba(168,85,247,0.15)] backdrop-blur-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 opacity-20"></div>
              <div className="h-6 w-full bg-slate-950 rounded-full overflow-hidden mb-16 p-1.5 border border-white/5">
                <div className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-600 transition-all duration-1000 rounded-full shadow-[0_0_30px_rgba(168,85,247,0.5)]" style={{ width: `${progress}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-10">
                {[
                  { id: 'frames', label: 'Escanear Video', icon: Monitor },
                  { id: 'ai', label: 'Cerebro Ioao v3', icon: BrainCircuit },
                  { id: 'detecting', label: 'Perfil Alumno', icon: User },
                  { id: 'graphics', label: 'Nano Banana GPU', icon: Sparkles },
                ].map((s) => (
                  <div key={s.id} className={`flex items-center gap-6 p-8 rounded-[2.5rem] border transition-all duration-700 ${loadingStage === s.id ? 'bg-purple-600/10 border-purple-500/40 text-purple-400 scale-105 shadow-xl' : 'bg-slate-950/60 border-white/5 text-slate-700'}`}>
                    <div className={`${loadingStage === s.id ? 'animate-pulse' : ''}`}>
                       {loadingStage === s.id ? <Loader2 className="animate-spin w-8 h-8" /> : <CheckCircle className={`w-8 h-8 ${progress > (s.id === 'frames' ? 30 : s.id === 'ai' ? 60 : 90) ? 'text-purple-600' : ''}`} />}
                    </div>
                    <span className="font-black uppercase text-xs tracking-[0.2em]">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {recap && (
          <div className="space-y-20 animate-in fade-in slide-in-from-bottom-20 duration-1000 pb-32">
            <div className="bg-slate-900/40 p-16 rounded-[6rem] border border-white/10 flex flex-col md:flex-row justify-between items-center gap-16 backdrop-blur-3xl relative overflow-hidden">
               <div className="absolute -top-32 -left-32 w-64 h-64 bg-purple-600/10 blur-[100px] rounded-full"></div>
               <div className="space-y-8 relative z-10">
                  <button onClick={() => setRecap(null)} className="text-purple-500 font-black text-sm uppercase tracking-[0.5em] flex items-center gap-3 hover:translate-x-[-8px] transition-all group">
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Nueva Tutoría
                  </button>
                  <div>
                    <h2 className="text-8xl font-[1000] tracking-tighter italic uppercase text-white leading-[0.85]">{recap.meetingTitle}</h2>
                    <div className="flex items-center gap-6 mt-6">
                      <span className="text-slate-500 font-black uppercase text-xs tracking-[0.4em]">{recap.date}</span>
                      <div className="h-1.5 w-1.5 bg-slate-700 rounded-full"></div>
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 font-black uppercase text-xs tracking-[0.4em]">{recap.slides.length} Slides Maestros</span>
                    </div>
                  </div>
               </div>
               <div className="shrink-0 relative z-10">
                  <button 
                    disabled={isExporting}
                    onClick={exportToPDF} 
                    className={`group relative overflow-hidden bg-white text-black px-16 py-8 rounded-[3rem] font-[1000] hover:scale-105 active:scale-95 transition-all shadow-[0_40px_100px_rgba(255,255,255,0.15)] flex items-center gap-5 text-2xl ${isExporting ? 'opacity-70 cursor-wait' : ''}`}
                  >
                    {isExporting ? <Loader2 className="animate-spin w-8 h-8" /> : <Download className="w-8 h-8 group-hover:translate-y-1 transition-transform" />}
                    {isExporting ? 'Exportando PDF...' : 'Descargar PDF Maestro'}
                  </button>
               </div>
            </div>

            <SlideViewer ref={viewerRef} slides={recap.slides} student={recap.student} />

            <div className="grid lg:grid-cols-2 gap-16">
               <div className="bg-slate-950 p-20 rounded-[5rem] border border-white/5 space-y-12 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 transition-transform group-hover:rotate-12 group-hover:scale-[2] duration-1000"><FileText className="w-40 h-40 text-purple-500" /></div>
                  <h3 className="text-4xl font-[1000] italic uppercase tracking-tighter flex items-center gap-5 text-white">
                     <div className="w-12 h-12 rounded-2xl bg-purple-600/20 flex items-center justify-center"><FileText className="text-purple-500 w-6 h-6" /></div>
                     Resumen del Tutor
                  </h3>
                  <p className="text-2xl text-slate-400 font-medium leading-[1.4] relative z-10">{recap.summary}</p>
               </div>
               <div className="bg-gradient-to-br from-purple-900/10 to-indigo-900/10 p-20 rounded-[5rem] border border-white/10 space-y-12 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 transition-transform group-hover:rotate-12 group-hover:scale-[2] duration-1000"><Target className="w-40 h-40 text-purple-500" /></div>
                  <h3 className="text-4xl font-[1000] italic uppercase tracking-tighter flex items-center gap-5 text-white">
                     <div className="w-12 h-12 rounded-2xl bg-purple-600/20 flex items-center justify-center"><Target className="text-purple-500 w-6 h-6" /></div>
                     Competencias Adquiridas
                  </h3>
                  <ul className="space-y-8 relative z-10">
                    {recap.keyPoints.map((p, i) => (
                      <li key={i} className="flex gap-8 items-start group/item">
                        <div className="w-12 h-12 rounded-[1.2rem] bg-purple-600 text-white flex items-center justify-center font-[1000] shrink-0 text-xl shadow-lg shadow-purple-900/40 group-hover/item:scale-110 transition-transform">{i+1}</div>
                        <p className="text-2xl font-bold text-slate-200 leading-tight pt-1">{p}</p>
                      </li>
                    ))}
                  </ul>
               </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-10 mt-32 mb-16 text-center">
        <div className="flex flex-col items-center gap-6">
           <LogoIoao className="h-8 grayscale opacity-20" />
           <p className="text-[11px] font-[900] text-slate-700 uppercase tracking-[0.6em]">IOAO MASTERCLASS ENGINE &bull; 2025 MASTER EDITION</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
