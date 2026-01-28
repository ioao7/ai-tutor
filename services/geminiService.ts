
import { GoogleGenAI, Type } from "@google/genai";
import { RecapData, SlideType } from "../types";

export const generateGraphic = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `High-quality educational professional 3D infographic or diagram about: ${prompt}. Ultra-modern aesthetic, dark mode background, purple and neon accents, clean typography, 8k resolution, cinematic lighting.` }],
    },
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return '';
};

export const processMeetingAudio = async (
  audioBase64: string, 
  screenshots: string[]
): Promise<RecapData> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    Eres un Director de Educación y Diseño de IA Senior en la academia "IOAO". Tu misión es analizar una tutoría y crear una MASTERCLASS PREMIUM de mínimo 15 slides.

    TAREAS DE EXTRACCIÓN CRÍTICAS:
    1. IDENTIFICA el nombre del alumno basándote en el audio o texto de las imágenes.
    2. IDENTIFICA qué índice de las imágenes enviadas (0, 1, 2...) contiene mejor el rostro del alumno para la bienvenida personalizada.
    
    ESTRUCTURA DE LA MASTERCLASS (Mínimo 15 slides):
    - Slide 1: Portada impactante (TITLE).
    - Slide 2: Bienvenida personalizada al alumno detectado (STUDENT_WELCOME).
    - Slide 3: Resumen Ejecutivo (SUMMARY).
    - Slides 4-13: Desarrollo técnico profundo. Mezcla de DEFINITION (conceptos), CODE (ejemplos), INFOGRAPHIC (diagramas), GENERATED_VISUAL (IA Nano Banana), y VISUAL (screenshots reales).
    - Slide 14: Puntos clave y conclusiones (BULLETS).
    - Slide 15: Próximos pasos y Despedida (TITLE).

    REGLAS:
    - Lenguaje: Español técnico y educativo de alta calidad.
    - Personalización: Usa el nombre del alumno en los textos donde haga sentido.
    - Calidad Visual: Proporciona prompts detallados para las imágenes generadas por IA.
    - Screenshots: Referencia las capturas reales usando el índice numérico en 'screenshotUrl'.

    OBLIGATORIO: Devuelve SOLO el objeto JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { inlineData: { mimeType: "audio/webm", data: audioBase64 } },
          ...screenshots.map(s => ({ inlineData: { mimeType: "image/jpeg", data: s.split(',')[1] } })),
          { text: "Analiza esta tutoría de Ioao. Detecta al alumno y genera su masterclass de 15 slides en JSON." }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          meetingTitle: { type: Type.STRING },
          date: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          studentDetected: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              faceFrameIndex: { type: Type.NUMBER, description: "Índice del screenshot con la cara del alumno" }
            }
          },
          slides: {
            type: Type.ARRAY,
            minItems: 15,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: Object.values(SlideType) },
                title: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                content: { type: Type.STRING },
                points: { type: Type.ARRAY, items: { type: Type.STRING } },
                imagePrompt: { type: Type.STRING },
                screenshotUrl: { type: Type.STRING },
                term: { type: Type.STRING },
                definition: { type: Type.STRING },
                codeSnippet: { type: Type.STRING },
                language: { type: Type.STRING }
              },
              required: ["type", "title"]
            }
          }
        },
        required: ["meetingTitle", "date", "summary", "keyPoints", "slides", "studentDetected"]
      }
    }
  });

  const rawText = response.text;
  if (!rawText) throw new Error("No se recibió respuesta de la IA");
  
  const result = JSON.parse(rawText.trim()) as any;
  
  // Create student info from detection
  const student: any = {
    name: result.studentDetected?.name || 'Alumno',
    photoUrl: screenshots[result.studentDetected?.faceFrameIndex] || screenshots[0]
  };

  // Map screenshots
  result.slides = result.slides.map((slide: any) => {
    const idx = parseInt(slide.screenshotUrl || "");
    if (!isNaN(idx) && screenshots[idx]) {
      slide.screenshotUrl = screenshots[idx];
    }
    return slide;
  });

  return {
    ...result,
    student
  } as RecapData;
};
