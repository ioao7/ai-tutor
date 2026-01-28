
import React, { useState } from 'react';
import { Apple, Download, ShieldCheck, Monitor, ArrowRight, Check, Layout } from 'lucide-react';

interface MacInstallerProps {
  onComplete: () => void;
}

export const MacInstaller: React.FC<MacInstallerProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);

  const steps = [
    {
      title: "Bienvenido a AI Tutor Desktop",
      desc: "Convierte tus tutorías en material didáctico. Ahora optimizado para correr como app independiente en macOS.",
      icon: <Apple className="w-12 h-12 text-slate-800" />,
      action: "Configurar"
    },
    {
      title: "Sal del Navegador",
      desc: "Haz clic en 'Compartir' > 'Instalar AI Tutor Recap' en tu navegador. Esto te permitirá usar la app desde el Dock sin barras de navegación.",
      icon: <Layout className="w-12 h-12 text-indigo-600" />,
      action: "Siguiente"
    },
    {
      title: "Google Meet Desktop",
      desc: "Nuestra app puede capturar la versión de escritorio de Meet. Al grabar, selecciona 'Toda la pantalla' y activa el audio del sistema.",
      icon: <Monitor className="w-12 h-12 text-blue-600" />,
      action: "Entendido"
    },
    {
      title: "Permisos de macOS",
      desc: "Ve a Ajustes > Privacidad > Grabación de Pantalla. Asegúrate de que tanto tu navegador como la App de Tutoría tengan permiso.",
      icon: <ShieldCheck className="w-12 h-12 text-green-600" />,
      action: "Finalizar"
    }
  ];

  const current = steps[step - 1];

  const nextStep = () => {
    if (step < steps.length) {
      setStep(step + 1);
    } else {
      localStorage.setItem('mac-installed', 'true');
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col md:flex-row border border-white/20 animate-in zoom-in-95 duration-500">
        {/* Sidebar */}
        <div className="md:w-1/3 bg-slate-50/80 p-12 flex flex-col justify-between border-r border-slate-100">
          <div className="space-y-8">
            <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center border border-slate-100 transition-transform hover:rotate-6">
              <Apple className="w-8 h-8 text-slate-900" />
            </div>
            <div className="space-y-6">
              {steps.map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full transition-all duration-700 ${step > i + 1 ? 'bg-green-500' : step === i + 1 ? 'bg-indigo-600 scale-125 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`} />
                  <span className={`text-xs font-black uppercase tracking-widest ${step === i + 1 ? 'text-indigo-600' : 'text-slate-400'}`}>Paso {i+1}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-1">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Ioao Edition</p>
             <p className="text-[10px] text-slate-300 font-medium tracking-tight text-indigo-400">Desktop Sync Enabled</p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-16 md:p-24 flex flex-col justify-center bg-gradient-to-br from-white to-slate-50">
          <div className="mb-10">
            <div className="p-6 bg-white rounded-[2.5rem] border border-slate-100 inline-block shadow-xl shadow-slate-100/50">
              {current.icon}
            </div>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-6 leading-tight">
            {current.title}
          </h2>
          <p className="text-xl text-slate-500 leading-relaxed mb-12 max-w-md font-medium">
            {current.desc}
          </p>
          <div className="flex">
            <button
              onClick={nextStep}
              className="group flex items-center gap-4 px-10 py-5 bg-slate-900 hover:bg-black text-white rounded-[2rem] font-black shadow-2xl transition-all transform hover:-translate-y-1 active:scale-95"
            >
              {current.action}
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
