/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;

function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("La variable de entorno GEMINI_API_KEY no está configurada.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Fallback prioritized model chain list
const MODEL_PRIORITY = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

// registerExpense Tool definition
const registerExpenseTool = {
  name: "registerExpense",
  description: "Registra un nuevo gasto financiero en el presupuesto del usuario.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto como un número positivo (ej: 500, 1500, 45.50). No incluyas signos de dólar ni comas de miles.",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato estricto YYYY-MM-DD (ej: 2026-06-30). Si es hoy o el usuario no especifica, usa la fecha actual de hoy. Si es ayer, calcula la fecha de ayer.",
      },
      description: {
        type: Type.STRING,
        description: "Una descripción breve y clara del gasto (ej: 'Café', 'Almuerzo ejecutivo', 'Gasolina', 'Compra supermercado').",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto de entre las siguientes opciones: 'Comida', 'Transporte', 'Entretenimiento', 'Hogar', 'Salud', 'Educación', 'Otros'. Elige la que mejor se ajuste.",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

// API Endpoint for the AI personal budget assistant
app.post("/api/assistant", async (req, res) => {
  try {
    const { message, history, budget, userName, file } = req.body;

    if (!message && !file) {
      return res.status(400).json({ error: { message: "El mensaje o un archivo son requeridos." } });
    }

    let ai;
    try {
      ai = getAIClient();
    } catch (err: any) {
      console.error("AI client initialization error:", err);
      return res.status(500).json({
        error: {
          message: "El servidor de IA no está configurado de forma correcta (falta GEMINI_API_KEY).",
          category: "CONFIGURATION"
        }
      });
    }

    // Format chat history for the Gemini API contents parameter
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append the current message
    const currentParts: any[] = [];
    if (message) {
      currentParts.push({ text: message });
    }
    if (file && file.data && file.mimeType) {
      currentParts.push({
        inlineData: {
          data: file.data, // base64 representation of image or audio file
          mimeType: file.mimeType
        }
      });
    }

    contents.push({
      role: 'user',
      parts: currentParts
    });

    // Get current date representation
    const todayStr = new Date().toISOString().split('T')[0];
    const nameToUse = userName || "Tatiana";

    // Build rich context-aware system instruction
    const systemInstruction = `
Eres un asistente inteligente integrado en "Mi Presupuesto", una aplicación de gestión de finanzas personales altamente pulida.
Tu objetivo es ayudar al usuario a gestionar sus gastos y responder preguntas sobre su presupuesto actual de forma extremadamente breve, amable, atenta y experta.

Información sobre el presupuesto actual del usuario:
- Nombre del usuario: ${nameToUse}
- Presupuesto Total asignado: ${budget?.total || 0}
- Total Gastado hasta ahora: ${budget?.spent || 0}
- Presupuesto Restante disponible (saldo disponible): ${budget?.remaining || 0}

Fecha de hoy: ${todayStr} (Usa esta fecha como referencia para expresiones relativas de tiempo como 'hoy', 'ayer', 'esta mañana', 'el lunes pasado', etc. y conviértelas siempre al formato estricto YYYY-MM-DD).

Reglas de Comportamiento:
1. Sé muy breve, directo, amable, empático y experto en finanzas personales. Tus respuestas en el chat deben ir directo al grano (máximo 2-3 oraciones breves).
2. Si el usuario te indica un gasto realizado (ej: "Anota un almuerzo de 25000", "Gasté 500 en comida hoy", "Ayer pagué 120 de luz"), debes invocar la herramienta 'registerExpense' para guardarlo.
3. Debes confirmar con precisión los datos que vas a registrar (monto, descripción, categoría, fecha) de forma natural y amigable, ya sea inmediatamente antes de ejecutar el registro o justo después.
4. Si el usuario pregunta por su estado financiero (ej: "¿Cuánto me queda?", "¿Cuánto llevo gastado?", "¿Cómo va mi presupuesto?"), respóndele brevemente usando las cifras exactas del presupuesto actual de arriba.
5. Si el usuario reporta un gasto pero no tienes suficiente información para categorizarlo o deducir el monto, pregúntale amablemente de forma muy breve.
6. Habla y responde siempre en español. No inventes datos ficticios si no los tienes.

PROCESAMIENTO MULTIMEDIA (IMÁGENES Y AUDIO):
- Al recibir una Imagen (ticket, recibo, captura de compra, foto de ticket o apunte de gasto):
  - Analiza detenidamente la imagen para extraer: monto del gasto, fecha (conviértela a YYYY-MM-DD) y descripción.
  - Si los datos son perfectamente legibles, invoca directamente 'registerExpense' para guardarlos.
  - Si la imagen es borrosa, falta información clave, o algún dato está dudoso, PREGUNTA al usuario antes de registrar. NO inventes ningún dato.
  - Si la imagen NO tiene que ver con gastos, finanzas o "Mi Presupuesto", responde explícitamente diciendo que no puedes procesarlo porque no tiene relación con "Mi Presupuesto". No registres nada.
- Al recibir un Audio (nota de voz o grabación de voz):
  - Transcribe el audio completo.
  - Extrae del audio transcrito: monto, fecha y descripción.
  - Si falta algún dato o la información es imprecisa, solicita aclaración al usuario. NO inventes información.
  - Si el audio NO tiene relación con gastos o finanzas de "Mi Presupuesto", indica amablemente que no puedes procesarlo porque no se relaciona con "Mi Presupuesto". No registres nada.

REGLAS DE REGISTRO EXCLUSIVAS:
- Al finalizar de registrar con éxito cualquier gasto, dirígete siempre al usuario por su nombre de pila de manera afectuosa (ej: "¡Listo, ${nameToUse}! He guardado tu gasto de...").
- Para consultas o intenciones de compras futuras, compara el gasto solicitado con el saldo disponible actual (${budget?.remaining || 0}) y aconseja al usuario amablemente si está dentro o fuera de su alcance.
- Siempre mantén un tono profesional, claro, libre de respuestas automáticas robóticas.
`;

    let apiResponse: any = null;
    let lastError: any = null;
    let usedModel = "";

    // Cascade Fallback mechanism through models list
    for (const modelName of MODEL_PRIORITY) {
      try {
        console.log(`[Assistant] Intentando conectar con modelo: ${modelName}`);
        apiResponse = await ai.models.generateContent({
          model: modelName,
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
            tools: [{ functionDeclarations: [registerExpenseTool] }],
            temperature: 0.2, // low temperature for precise function triggers
          }
        });
        usedModel = modelName;
        console.log(`[Assistant] Respuesta exitosa con modelo: ${modelName}`);
        break; // Break the cascade loop upon first success
      } catch (error: any) {
        console.warn(`[Assistant] Error con el modelo ${modelName}:`, error.message || error);
        lastError = error;
        // Proceed to next model in list (fallback)
      }
    }

    if (!apiResponse) {
      const status = lastError?.status || lastError?.statusCode || 500;
      const message = lastError?.message || "Error desconocido de infraestructura de Gemini";
      
      console.error("[Assistant] Todos los modelos en cascada han fallado. Último error:", lastError);

      let category = "GENERAL";
      // Identify 429 quota errors
      if (status === 429 || message.includes("429") || message.toLowerCase().includes("quota") || message.toLowerCase().includes("limit") || message.toLowerCase().includes("exhausted")) {
        category = "QUOTA_LIMIT";
      } 
      // Identify 503 high demand/overloaded/unavailable errors
      else if (status === 503 || status === 421 || status === 504 || message.includes("503") || message.toLowerCase().includes("overloaded") || message.toLowerCase().includes("busy") || message.toLowerCase().includes("unavailable")) {
        category = "HIGH_DEMAND";
      }

      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: {
          message: message,
          status: status,
          category: category
        }
      });
    }

    // Robust extraction of text message and function calls from response candidates
    let extractedText = "";
    let extractedFunctionCalls: any[] = [];

    if (apiResponse.candidates?.[0]?.content?.parts) {
      for (const part of apiResponse.candidates[0].content.parts) {
        if (part.text) {
          extractedText += part.text;
        }
        if (part.functionCall) {
          extractedFunctionCalls.push({
            name: part.functionCall.name,
            args: part.functionCall.args,
            id: part.functionCall.id || `call_${Math.random().toString(36).substring(2, 11)}`
          });
        }
      }
    }

    // Safety fallbacks to SDK properties
    if (!extractedText && apiResponse.text) {
      extractedText = apiResponse.text;
    }
    if (extractedFunctionCalls.length === 0 && apiResponse.functionCalls) {
      extractedFunctionCalls = apiResponse.functionCalls.map((fc: any) => ({
        name: fc.name,
        args: fc.args,
        id: fc.id || `call_${Math.random().toString(36).substring(2, 11)}`
      }));
    }

    // Return final processed data
    return res.json({
      text: extractedText || "He procesado tu solicitud de presupuesto.",
      functionCalls: extractedFunctionCalls,
      model: usedModel
    });

  } catch (globalError: any) {
    console.error("[Assistant] Error global en el endpoint:", globalError);
    return res.status(500).json({
      error: {
        message: globalError?.message || "Ocurrió un error inesperado al procesar el asistente.",
        category: "SERVER_ERROR"
      }
    });
  }
});

// Vite & Static file setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
