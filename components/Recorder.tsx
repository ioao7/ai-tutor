
import React, { useState, useRef, useEffect } from 'react';
import { Mic, Video, StopCircle, AlertCircle, Play, Settings, Monitor, AppWindow as WindowIcon } from 'lucide-react';

interface RecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

export const Recorder: React.FC<RecorderProps> = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState<{message: string, isSystem?: boolean} | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      setError(null);
      
      // Permitimos capturar TODA la pantalla o VENTANAS específicas (como la app de Meet)
      // En macOS, para capturar audio de otra APP (Meet Desktop), el usuario debe seleccionar "Toda la pantalla"
      // y marcar "Compartir audio del sistema" en el diálogo nativo.
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: {
          autoGainControl: false,
          echoCancellation: false,
          noiseSuppression: false,
          // @ts-ignore - Propiedad específica de Chrome/Edge para capturar audio de sistema
          systemAudio: 'include' 
        }
      });

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') 
        ? 'video/webm;codecs=vp9,opus' 
        : 'video/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const finalBlob = new Blob(chunksRef.current, { type: mimeType });
        onRecordingComplete(finalBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      
      intervalRef.current = window.setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error("Recording error:", err);
      if (err.name === 'NotAllowedError') {
        setError({
          message: "Para grabar la App de Meet, selecciona 'Toda la pantalla' y marca 'Compartir audio del sistema'.",
          isSystem: true
        });
      } else {
        setError({ message: "Error técnico: Asegúrate de dar permisos de grabación de pantalla en Ajustes del Sistema." });
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      setTimer(0);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-10 bg-white/90 backdrop-blur-2xl rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.15)] border border-white/50">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-900">Grabador Multi-App</h2>
        <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
          <Monitor className="w-4 h-4" /> Compatible con Google Meet Desktop
        </p>
      </div>

      <div className="relative group">
        <div className={`w-48 h-48 rounded-[3rem] flex items-center justify-center border-[12px] transition-all duration-700 shadow-inner ${isRecording ? 'border-red-100 bg-red-50/30 scale-105' : 'border-slate-100 bg-slate-50/50'}`}>
          {isRecording ? (
            <div className="flex flex-col items-center">
              <span className="text-4xl font-mono font-black text-red-600 tabular-nums tracking-tighter">{formatTime(timer)}</span>
              <div className="flex gap-1 mt-2">
                <div className="w-1 h-1 rounded-full bg-red-400 animate-pulse"></div>
                <div className="w-1 h-1 rounded-full bg-red-400 animate-pulse [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 rounded-full bg-red-400 animate-pulse [animation-delay:0.4s]"></div>
              </div>
            </div>
          ) : (
            <div className="relative">
               <WindowIcon className="w-16 h-16 text-slate-200" />
               <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-lg shadow-sm">
                  <Play className="w-4 h-4 text-indigo-500 fill-current" />
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col w-full gap-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="group flex items-center justify-center gap-3 px-10 py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black shadow-2xl transition-all transform hover:-translate-y-1 active:scale-95"
          >
            <Monitor className="w-5 h-5 group-hover:text-indigo-400 transition-colors" />
            Grabar App de Meet
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex items-center justify-center gap-3 px-10 py-5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black shadow-xl shadow-red-200 transition-all transform hover:-translate-y-1 active:scale-95"
          >
            <StopCircle className="w-5 h-5" />
            Terminar Sesión
          </button>
        )}
      </div>

      {error && (
        <div className="w-full bg-amber-50 border border-amber-200 p-5 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <AlertCircle className="w-4 h-4" />
            Configuración Necesaria
          </div>
          <p className="text-xs text-amber-700 leading-relaxed font-medium">{error.message}</p>
          <div className="text-[10px] text-amber-600 bg-white/50 p-2 rounded-lg border border-amber-100 italic">
             Nota: macOS requiere seleccionar "Toda la pantalla" para capturar audio de aplicaciones externas.
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 pt-2">
        <div className="flex -space-x-2">
          <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-indigo-600 text-[10px] font-bold">ME</div>
          <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-800 flex items-center justify-center text-white text-[10px] font-bold">AI</div>
        </div>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Listo para vincular</span>
      </div>
    </div>
  );
};
