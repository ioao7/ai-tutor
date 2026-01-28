
import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { SlideData, SlideType, StudentInfo } from '../types';
import { 
  ChevronLeft, ChevronRight, GraduationCap, Zap, Sparkles, 
  User, Target, Info, FileText, Code, Layout, Lightbulb, 
  CheckCircle2, ArrowRight, BrainCircuit 
} from 'lucide-react';

interface SlideViewerProps {
  slides: SlideData[];
  student?: StudentInfo;
}

// Logo oficial recreado fielmente basado en la imagen
export const LogoIoao = ({ className = "h-10" }: { className?: string }) => (
  <div className={`flex items-center select-none ${className}`}>
    <span className="text-[#2D0A45] font-[900] italic text-4xl tracking-tighter leading-none">Io</span>
    <div className="mx-0.5 relative">
      <svg width="32" height="60" viewBox="0 0 32 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]">
        <path d="M20 0L0 34H12L8 60L32 24H18L20 0Z" fill="#A855F7" />
      </svg>
    </div>
    <span className="text-[#2D0A45] font-[900] italic text-4xl tracking-tighter leading-none">ao</span>
  </div>
);

const SlideContent: React.FC<{ slide: SlideData, student?: StudentInfo, index?: number, total?: number }> = ({ slide, student, index, total }) => {
  const renderBody = () => {
    switch (slide.type) {
      case SlideType.TITLE:
        return (
          <div className="relative h-full flex flex-col items-center justify-center text-center p-20 overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1)_0%,transparent_70%)]"></div>
             <div className="mb-16 relative scale-125">
                <div className="absolute inset-0 bg-purple-500 blur-[60px] opacity-20 animate-pulse"></div>
                <LogoIoao className="h-16" />
             </div>
             <div className="space-y-6 relative z-10">
                <h1 className="text-8xl font-[1000] text-white italic uppercase tracking-tighter leading-[0.85] max-w-5xl">
                   {slide.title}
                </h1>
                <div className="h-1.5 w-40 bg-gradient-to-r from-purple-500 to-pink-500 mx-auto rounded-full"></div>
                <p className="text-3xl text-slate-400 font-bold max-w-3xl mx-auto mt-8 bg-white/5 backdrop-blur-md px-10 py-5 rounded-[2rem] border border-white/10">
                   {slide.subtitle || slide.content}
                </p>
             </div>
             <div className="absolute bottom-20 flex items-center gap-4 text-slate-500 font-black uppercase tracking-[0.4em] text-xs">
                <Sparkles className="w-4 h-4 text-purple-500" /> Masterclass Exclusiva
             </div>
          </div>
        );

      case SlideType.STUDENT_WELCOME:
        return (
          <div className="h-full flex flex-col md:flex-row items-center p-24 gap-24 relative">
             <div className="flex-1 space-y-10 relative z-10">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-purple-600/10 border border-purple-500/20 rounded-2xl text-purple-400 text-sm font-black uppercase tracking-[0.2em] shadow-lg">
                   <User className="w-5 h-5" /> Perfil del Alumno Detectado
                </div>
                <h2 className="text-[9rem] font-[1000] text-white italic tracking-tighter leading-[0.8] animate-in slide-in-from-left duration-700">
                  HOLA,<br /> 
                  <span className="text-transparent bg-clip-text bg-gradient-to-br from-purple-400 via-fuchsia-400 to-pink-500">{student?.name || 'ALUMNO'}</span>
                </h2>
                <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl max-w-xl">
                   <p className="text-2xl text-slate-300 font-medium leading-relaxed">
                      Hoy transformamos nuestra tutoría en conocimiento estructurado. Esta guía de 15+ slides está personalizada 100% para ti.
                   </p>
                </div>
             </div>
             <div className="relative group shrink-0">
                <div className="absolute -inset-8 bg-purple-600/30 blur-[100px] rounded-full group-hover:bg-purple-500/40 transition-all duration-1000"></div>
                <div className="w-[32rem] h-[32rem] rounded-[6rem] overflow-hidden border-[16px] border-white/5 shadow-[0_80px_100px_-20px_rgba(0,0,0,0.6)] relative rotate-3 group-hover:rotate-0 transition-transform duration-700">
                   {student?.photoUrl ? (
                      <img src={student.photoUrl} className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" alt="Student" />
                   ) : (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                         <User className="w-32 h-32 text-slate-800" />
                      </div>
                   )}
                </div>
                <div className="absolute -bottom-6 -right-6 bg-purple-600 p-6 rounded-[2rem] shadow-2xl">
                   <ShieldCheckIcon />
                </div>
             </div>
          </div>
        );

      case SlideType.BULLETS:
      case SlideType.SUMMARY:
        return (
          <div className="h-full p-20 flex flex-col">
             <div className="flex items-end justify-between mb-16">
                <div className="flex items-center gap-8">
                   <div className="w-3 h-20 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full shadow-[0_0_20px_rgba(168,85,247,0.4)]"></div>
                   <div>
                      <h2 className="text-6xl font-[1000] text-white italic uppercase tracking-tighter leading-none">{slide.title}</h2>
                      <p className="text-purple-400 font-black uppercase text-xs tracking-[0.4em] mt-3">{slide.subtitle || 'Análisis de Tutoría'}</p>
                   </div>
                </div>
                <LogoIoao className="h-10 opacity-30" />
             </div>
             <div className="grid md:grid-cols-2 gap-16 flex-1">
                <div className="space-y-5">
                   {slide.points?.map((p, i) => (
                      <div key={i} className="flex gap-8 p-8 bg-slate-900/40 rounded-[2.5rem] border border-white/5 hover:bg-white/10 hover:-translate-y-1 transition-all group relative overflow-hidden">
                         <div className="absolute top-0 left-0 w-1 h-full bg-purple-500/0 group-hover:bg-purple-500/100 transition-all"></div>
                         <div className="w-12 h-12 rounded-2xl bg-purple-600/20 flex items-center justify-center text-purple-400 font-[900] shrink-0 text-xl border border-purple-500/20">{i+1}</div>
                         <p className="text-xl font-bold text-slate-200 leading-snug">{p}</p>
                      </div>
                   ))}
                </div>
                <div className="relative group">
                   <div className="absolute -inset-4 bg-gradient-to-tr from-purple-600/20 to-pink-600/20 rounded-[4rem] blur-2xl opacity-50"></div>
                   <div className="relative h-full rounded-[4rem] overflow-hidden border border-white/10 bg-slate-950 shadow-2xl">
                      {slide.imageUrl || slide.screenshotUrl ? (
                         <img src={slide.imageUrl || slide.screenshotUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center p-16 text-center">
                           <BrainCircuit className="w-24 h-24 text-purple-600 mb-8 opacity-40 animate-pulse" />
                           <p className="text-slate-500 font-black italic uppercase tracking-[0.2em] text-sm">{slide.content || 'Gráfico Educativo'}</p>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          </div>
        );

      case SlideType.DEFINITION:
        return (
          <div className="h-full flex items-center justify-center p-24">
             <div className="max-w-6xl w-full bg-slate-900/30 p-24 rounded-[6rem] border border-white/10 shadow-[0_100px_150px_-50px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-3xl">
                <div className="absolute -top-20 -right-20 p-20 opacity-5"><Lightbulb className="w-96 h-96 text-purple-500" /></div>
                <div className="flex items-center gap-4 mb-10">
                   <div className="bg-purple-600 px-5 py-2 rounded-xl text-white font-black text-xs uppercase tracking-widest">Glosario Master</div>
                   <div className="h-px flex-1 bg-white/10"></div>
                </div>
                <h3 className="text-9xl font-[1000] text-white italic tracking-tighter mb-12 leading-none">
                  {slide.term || slide.title}
                </h3>
                <div className="relative">
                   <p className="text-5xl text-slate-300 leading-[1.15] font-semibold bg-white/5 p-16 rounded-[4rem] border border-white/10 italic">
                      "{slide.definition || slide.content}"
                   </p>
                   <div className="absolute -bottom-8 -right-8 bg-slate-900 border border-white/10 p-6 rounded-3xl shadow-2xl">
                      <Zap className="w-10 h-10 text-purple-500 fill-purple-500" />
                   </div>
                </div>
             </div>
          </div>
        );

      case SlideType.CODE:
        return (
          <div className="h-full p-20 flex flex-col">
             <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-slate-800 rounded-3xl flex items-center justify-center border border-white/10 shadow-lg">
                    <Code className="text-purple-400 w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-5xl font-[1000] text-white italic uppercase tracking-tighter">{slide.title}</h2>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Implementación Práctica</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="bg-slate-800/80 text-purple-400 px-8 py-3 rounded-2xl font-black uppercase text-xs tracking-[0.2em] border border-purple-500/20 shadow-xl">
                    {slide.language || 'python'}
                  </span>
                </div>
             </div>
             <div className="flex-1 bg-[#010409] rounded-[4.5rem] border border-white/10 overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] flex flex-col">
                <div className="bg-slate-900/90 px-12 py-6 border-b border-white/5 flex justify-between items-center">
                   <div className="flex gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500/40"></div>
                      <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40"></div>
                      <div className="w-4 h-4 rounded-full bg-green-500/20 border border-green-500/40"></div>
                   </div>
                   <div className="text-[10px] text-slate-600 font-black uppercase tracking-widest">ioao_compiler_v3.0</div>
                </div>
                <div className="flex-1 p-16 font-mono text-2xl text-purple-200/90 leading-relaxed overflow-auto scrollbar-thin">
                   <pre className="whitespace-pre-wrap"><code>{slide.codeSnippet || slide.content}</code></pre>
                </div>
             </div>
          </div>
        );

      default:
        return (
          <div className="h-full flex flex-col items-center justify-center p-20 text-center relative overflow-hidden">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(168,85,247,0.15),transparent_70%)]"></div>
             <div className="p-10 bg-purple-600/10 rounded-[3rem] border border-purple-500/20 mb-12 relative">
                <Sparkles className="w-24 h-24 text-purple-500 animate-pulse" />
             </div>
             <h2 className="text-7xl font-[1000] text-white uppercase italic tracking-tighter leading-none mb-10">{slide.title}</h2>
             <div className="max-w-3xl bg-white/5 p-12 rounded-[3.5rem] border border-white/10 backdrop-blur-xl">
                <p className="text-2xl text-slate-400 font-bold leading-relaxed">{slide.content}</p>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="relative h-full w-full bg-[#020617] overflow-hidden">
       {/* Fondos dinámicos ultra-premium */}
       <div className="absolute top-0 left-0 w-full h-full opacity-40">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
          <div className="absolute -top-96 -left-96 w-[60rem] h-[60rem] bg-purple-600/10 blur-[200px] rounded-full"></div>
          <div className="absolute -bottom-96 -right-96 w-[60rem] h-[60rem] bg-indigo-600/10 blur-[200px] rounded-full"></div>
       </div>
       
       {/* Header de Slide */}
       <div className="absolute top-12 left-16 z-20 flex items-center gap-10">
          <LogoIoao className="h-10" />
          <div className="h-6 w-px bg-white/10"></div>
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">Tutoría Avanzada</span>
       </div>
       
       <div className="relative z-10 h-full">
         {renderBody()}
       </div>

       {/* Footer de Slide */}
       {total && (
          <div className="absolute bottom-12 right-16 flex items-center gap-8 z-20">
             <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-purple-500 uppercase tracking-[0.4em] mb-2">Masterclass Progress</span>
                <div className="h-1 w-48 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                   <div className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-700 ease-out" style={{ width: `${((index || 0) + 1) / total * 100}%` }}></div>
                </div>
             </div>
             <div className="bg-slate-900 border border-white/10 w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-xl font-black text-white italic">{index !== undefined ? (index + 1).toString().padStart(2, '0') : '00'}</span>
             </div>
          </div>
       )}
    </div>
  );
};

const ShieldCheckIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const SlideViewer = forwardRef<any, SlideViewerProps>(({ slides, student }, ref) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const printRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    getPrintElement: () => printRef.current,
    getCurrentSlide: () => slides[currentIdx]
  }));

  const next = () => setCurrentIdx((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrentIdx((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="w-full space-y-12">
      {/* Viewer principal */}
      <div className="relative aspect-video bg-black rounded-[5rem] overflow-hidden border border-white/10 shadow-[0_80px_150px_-30px_rgba(0,0,0,1)] group">
        <SlideContent slide={slides[currentIdx]} student={student} index={currentIdx} total={slides.length} />

        {/* Controles de Navegación */}
        <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center z-30">
           <button onClick={prev} className="p-6 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-2xl border border-white/10 -translate-x-6 group-hover:translate-x-0 transition-all shadow-2xl">
              <ChevronLeft className="w-10 h-10" />
           </button>
        </div>
        <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center z-30">
           <button onClick={next} className="p-6 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-2xl border border-white/10 translate-x-6 group-hover:translate-x-0 transition-all shadow-2xl">
              <ChevronRight className="w-10 h-10" />
           </button>
        </div>

        {/* Indicadores de Slide */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-30 bg-black/50 backdrop-blur-2xl px-8 py-4 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
           {slides.map((_, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentIdx(i)}
                className={`h-2 transition-all duration-700 rounded-full shadow-lg ${currentIdx === i ? 'w-16 bg-gradient-to-r from-purple-500 to-pink-500' : 'w-3 bg-slate-700 hover:bg-slate-600'}`}
              />
           ))}
        </div>
      </div>

      {/* Contenedor invisible para exportación PDF (FUERA DE PANTALLA, NO 'hidden') */}
      <div className="fixed top-0 left-[-10000px] pointer-events-none" aria-hidden="true">
        <div ref={printRef} className="bg-[#020617]">
          {slides.map((s, i) => (
            <div key={i} className="aspect-video w-[2560px] h-[1440px] relative">
              <SlideContent slide={s} student={student} index={i} total={slides.length} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
