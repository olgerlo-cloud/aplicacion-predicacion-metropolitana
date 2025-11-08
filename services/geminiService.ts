
import { GoogleGenAI, Type } from "@google/genai";
import { Shift, User } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface WeeklyStats {
    completed: number;
    covered: number;
    missed: number;
    activeMembers: number;
}

export const generateEncouragementMessage = async (stats: WeeklyStats): Promise<string> => {
  if (!API_KEY) {
    return "La función de IA está desactivada. Queridos hermanos, ¡gracias por su excelente espíritu! Esta semana se cumplieron todos los turnos. Jehová bendice su esfuerzo constante en este hermoso privilegio.";
  }
  
  try {
    const prompt = `Genera un mensaje de ánimo breve y espiritual para el equipo de predicación pública de Girón. Debe ser cálido, motivador y agradecido, como si lo dijeran los coordinadores (Olger y David). Usa estos datos semanales:
- Turnos cumplidos: ${stats.completed}
- Reemplazos cubiertos con éxito: ${stats.covered}
- Ausencias sin cubrir: ${stats.missed}
- Total de hermanos activos: ${stats.activeMembers}

El tono debe ser fraternal y reflejar gratitud, usando expresiones como “hermoso privilegio”, “presencia digna”, “constancia en el servicio” y “agradecemos su amor por la predicación”. Mantenlo por debajo de 70 palabras.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 1,
        topK: 1,
        maxOutputTokens: 200,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error generating message with Gemini API:", error);
    return "Hubo un error al generar el mensaje. Por favor, inténtelo de nuevo.";
  }
};

export const suggestReplacement = async (shift: Shift, availableUsers: User[], allParticipants: User[]): Promise<{userId: string, reason: string}> => {
  if (!API_KEY) {
    if (availableUsers.length > 0) {
      return { userId: availableUsers[0].id, reason: "Sugerencia de respaldo: este es el primer usuario disponible en la lista." };
    }
    return Promise.reject("La función de IA está desactivada y no hay usuarios disponibles.");
  }

  if (availableUsers.length === 0) {
      return Promise.reject("No hay usuarios disponibles para sugerir.");
  }

  try {
    const prompt = `Eres un asistente para un coordinador de predicación pública. Tu tarea es sugerir el mejor reemplazo para un turno.

Contexto:
- Turno a cubrir: ${shift.day}, ${shift.time}.
- El participante original no puede asistir.

Candidatos disponibles (han marcado este horario como disponible):
${availableUsers.map(u => `- ${u.name} (ID: ${u.id})`).join('\n')}

Todos los participantes en el programa (para contexto general):
${allParticipants.map(p => `- ${p.name}`).join('\n')}

Por favor, analiza la lista de candidatos disponibles y sugiere el más idóneo. Considera factores como la equidad (no sobrecargar siempre a los mismos). Devuelve tu respuesta en formato JSON.

Sugerencia:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            userId: {
              type: Type.STRING,
              description: 'El ID del usuario sugerido.'
            },
            reason: {
              type: Type.STRING,
              description: 'Una explicación breve y amable de por qué se sugiere a este usuario.'
            }
          },
          required: ['userId', 'reason']
        },
      }
    });

    const jsonText = response.text.trim();
    const cleanedJsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    const suggestion = JSON.parse(cleanedJsonText);
    
    if (!availableUsers.some(u => u.id === suggestion.userId)) {
        console.warn("Gemini suggested a user not in the available list. Falling back to the first available user.");
        return { userId: availableUsers[0].id, reason: `Sugerencia de respaldo: ${availableUsers[0].name} está disponible.` };
    }

    return suggestion;
  } catch (error) {
    console.error("Error suggesting replacement with Gemini API:", error);
    if (availableUsers.length > 0) {
        return { userId: availableUsers[0].id, reason: "Hubo un error con la IA. Se sugiere el primer usuario disponible." };
    }
    return Promise.reject("Error al contactar la IA y no hay usuarios para sugerencia de respaldo.");
  }
};