/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, X, Send, AlertTriangle, CheckCircle2, 
  User, Bot, HelpCircle, ArrowRight, PiggyBank,
  Check, Wallet, Mic, MicOff, Image, Paperclip, 
  Trash2, Camera, FileAudio
} from 'lucide-react';
import { Category, Transaction, MonthlyBudget } from '../types';
import { formatCurrency } from '../utils';

interface AssistantDrawerProps {
  budget: MonthlyBudget;
  onRegisterExpense: (tx: Omit<Transaction, 'id'>) => void;
  userName: string;
  onUserNameChange?: (name: string) => void;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  status?: 'sending' | 'success' | 'error';
  errorCategory?: string;
  technicalError?: string;
  expenseRegistered?: {
    amount: number;
    description: string;
    category: Category;
    date: string;
  };
}

interface AttachedFile {
  name: string;
  type: string;
  base64: string;
}

// Map any category string returned by Gemini to our typed frontend Category
function mapCategory(category: string): Category {
  const normalized = category.toLowerCase().trim();
  if (normalized.includes('comida') || normalized.includes('aliment') || normalized.includes('restaurante') || normalized.includes('cena') || normalized.includes('desayuno')) {
    return 'Alimentación';
  }
  if (normalized.includes('transp') || normalized.includes('bus') || normalized.includes('taxi') || normalized.includes('uber') || normalized.includes('gasolina') || normalized.includes('peaje') || normalized.includes('carro')) {
    return 'Transporte';
  }
  if (normalized.includes('servici') || normalized.includes('luz') || normalized.includes('agua') || normalized.includes('gas') || normalized.includes('internet') || normalized.includes('salud') || normalized.includes('educa') || normalized.includes('hogar') || normalized.includes('arriendo') || normalized.includes('alquiler') || normalized.includes('medicina')) {
    return 'Servicios';
  }
  if (normalized.includes('ropa') || normalized.includes('vestir') || normalized.includes('moda') || normalized.includes('calzado') || normalized.includes('zapato')) {
    return 'Ropa';
  }
  return 'Entretenimiento'; // default/fallback
}

export default function AssistantDrawer({ 
  budget, 
  onRegisterExpense, 
  userName, 
  onUserNameChange 
}: AssistantDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  
  // Voice Recording state variables
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize and update the chat greeting whenever userName changes
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `¡Hola, ${userName}! Soy tu asistente financiero inteligente. 🤖💼 Puedes hablarme con lenguaje natural (ej: "Anota 25.000 para el almuerzo de hoy" o "¿Cuánto presupuesto me queda?").\n\nTambién puedes adjuntar fotos de tus tickets/facturas de compras, o grabar/cargar notas de voz para que yo extraiga toda la información y la registre por ti.`,
        timestamp: new Date()
      }
    ]);
  }, [userName]);

  // Auto-scroll to the bottom of the chat on new messages or loading events
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isRecording, attachedFile]);

  // Voice recording handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Convert Blob to Base64 String
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          const base64String = base64data.split(',')[1];
          setAttachedFile({
            name: `nota_de_voz_${new Date().getTime()}.webm`,
            type: 'audio/webm',
            base64: base64String
          });
        };

        // Stop all media tracks to release hardware mic
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Setup live seconds counter
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Falla al iniciar la grabación de audio:", err);
      alert("No se pudo acceder al micrófono de su dispositivo. Verifique los permisos e intente de nuevo.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && !file.type.startsWith('audio/')) {
      alert("Formato no soportado. Por favor, arrastre solamente archivos de imagen (recibos) o audio (notas de voz).");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64data = reader.result as string;
      const base64String = base64data.split(',')[1];
      setAttachedFile({
        name: file.name,
        type: file.type,
        base64: base64String
      });
    };
  };

  // Click-to-upload handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64data = reader.result as string;
      const base64String = base64data.split(',')[1];
      setAttachedFile({
        name: file.name,
        type: file.type,
        base64: base64String
      });
    };
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSend = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const userText = input.trim();
    const fileToSend = attachedFile;
    if (!userText && !fileToSend) return;

    setInput('');
    setAttachedFile(null);
    setIsLoading(true);

    const userMsgId = `user_${Math.random().toString(36).substring(2, 11)}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: userText || `[Envió archivo: ${fileToSend?.name}]`,
      timestamp: new Date(),
      status: 'sending'
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const historyPayload = messages.slice(-10).map(m => ({
        role: m.role,
        text: m.text
      }));

      const bodyPayload: any = {
        message: userText || "Analiza el archivo adjunto para extraer los detalles del gasto (monto, fecha, descripción, categoría).",
        history: historyPayload,
        budget: {
          total: budget.total,
          spent: budget.spent,
          remaining: budget.remaining
        },
        userName: userName
      };

      if (fileToSend) {
        bodyPayload.file = {
          data: fileToSend.base64,
          mimeType: fileToSend.type
        };
      }

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyPayload)
      });

      // Mark the user message as successfully sent
      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, status: 'success' } : m));

      const data = await response.json();

      if (!response.ok || data.error) {
        throw {
          status: response.status,
          category: data.error?.category || 'GENERAL',
          message: data.error?.message || 'Error de comunicación con el servidor'
        };
      }

      // Handle function calls if present
      let expenseDetails = undefined;
      if (data.functionCalls && data.functionCalls.length > 0) {
        const fc = data.functionCalls[0];
        if (fc.name === 'registerExpense') {
          const { amount, description, category, date } = fc.args;
          const mappedCat = mapCategory(category);
          
          // Trigger the state update in parent App
          onRegisterExpense({
            amount: Number(amount),
            description: String(description),
            category: mappedCat,
            date: String(date || new Date().toISOString().split('T')[0]),
            paymentMethod: 'Efectivo' // default method
          });

          expenseDetails = {
            amount: Number(amount),
            description: String(description),
            category: mappedCat,
            date: String(date || new Date().toISOString().split('T')[0])
          };
        }
      }

      // Add Assistant Message
      setMessages(prev => [
        ...prev,
        {
          id: `asst_${Math.random().toString(36).substring(2, 11)}`,
          role: 'assistant',
          text: data.text,
          timestamp: new Date(),
          expenseRegistered: expenseDetails
        }
      ]);

    } catch (err: any) {
      console.error("Error calling assistant API:", err);
      
      const errorCategory = err.category || 'GENERAL';
      const techMessage = err.message || 'Error desconocido del servidor.';
      
      let friendlyText = 'Ocurrió un inconveniente al procesar tu solicitud.';
      if (err.status === 429 || errorCategory === 'QUOTA_LIMIT') {
        friendlyText = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
      } else if (err.status === 503 || errorCategory === 'HIGH_DEMAND') {
        friendlyText = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
      } else {
        friendlyText = `Falla técnica: ${techMessage}`;
      }

      setMessages(prev => {
        const updated = prev.map(m => m.id === userMsgId ? { ...m, status: 'error' } : m);
        return [
          ...updated,
          {
            id: `error_${Math.random().toString(36).substring(2, 11)}`,
            role: 'assistant',
            text: friendlyText,
            timestamp: new Date(),
            status: 'error',
            errorCategory: errorCategory,
            technicalError: techMessage
          }
        ];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (promptText: string) => {
    setInput(promptText);
  };

  return (
    <>
      {/* Floating Sparkles Bubble Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black py-4 px-5 rounded-2xl shadow-xl shadow-emerald-200 cursor-pointer border border-emerald-500 hover:scale-105 active:scale-95 transition-all group"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', delay: 1 }}
          whileHover={{ y: -3 }}
        >
          <div className="relative">
            <Sparkles size={20} className="animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-white" />
          </div>
          <span className="text-xs uppercase tracking-wider hidden sm:inline">Asistente IA</span>
        </motion.button>
      </div>

      {/* Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900 z-[110] backdrop-blur-xs"
            />

            {/* Chat Drawer container */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-[120] flex flex-col h-full overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-2.5">
                  <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-wide">Asistente IA</h3>
                      {onUserNameChange && (
                        <input
                          type="text"
                          value={userName}
                          onChange={(e) => onUserNameChange(e.target.value)}
                          className="text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 rounded px-1 py-0.5 outline-none focus:bg-white focus:border-emerald-400 w-16 text-center font-mono"
                          title="Cambiar Nombre de Usuario"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Gemini Multimodal</span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Chat Message List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                        isUser 
                          ? 'bg-slate-900 text-white' 
                          : msg.status === 'error' 
                            ? 'bg-rose-50 text-rose-500 border border-rose-100'
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                        {isUser ? <User size={14} /> : msg.status === 'error' ? <AlertTriangle size={14} /> : <Bot size={14} />}
                      </div>

                      {/* Content Box */}
                      <div className="space-y-2">
                        <div className={`p-4 rounded-2xl text-sm font-medium shadow-xs leading-relaxed ${
                          isUser 
                            ? 'bg-slate-900 text-white rounded-tr-none' 
                            : msg.status === 'error'
                              ? 'bg-rose-50 text-rose-700 border border-rose-100 rounded-tl-none font-bold'
                              : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                        }`}>
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          
                          {/* If a transaction was registered successfully, show a gorgeous green confirmation card with a checkmark */}
                          {msg.expenseRegistered && (
                            <motion.div
                              initial={{ scale: 0.9, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl space-y-2 text-emerald-900 text-xs"
                            >
                              <div className="flex items-center gap-2 text-emerald-700 font-bold">
                                <CheckCircle2 size={16} className="text-emerald-600 animate-bounce" />
                                <span>¡Gasto Registrado Exitosamente!</span>
                              </div>
                              <div className="space-y-1 pl-6 text-slate-600 font-semibold border-l-2 border-emerald-200">
                                <div><span className="text-slate-400 font-bold">Concepto:</span> {msg.expenseRegistered.description}</div>
                                <div><span className="text-slate-400 font-bold">Monto:</span> {formatCurrency(msg.expenseRegistered.amount)}</div>
                                <div><span className="text-slate-400 font-bold">Categoría:</span> <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] font-bold">{msg.expenseRegistered.category}</span></div>
                                <div><span className="text-slate-400 font-bold">Fecha:</span> {msg.expenseRegistered.date}</div>
                              </div>
                            </motion.div>
                          )}

                          {/* Technical error details button if errored */}
                          {!isUser && msg.status === 'error' && msg.technicalError && (
                            <details className="mt-2 text-[10px] text-rose-400 cursor-pointer">
                              <summary className="font-bold uppercase tracking-wider outline-none hover:text-rose-600">Ver Diagnóstico Técnico</summary>
                              <div className="mt-1.5 p-2 bg-rose-100/50 rounded-lg text-[11px] font-mono whitespace-pre-wrap break-all text-rose-800">
                                Category: {msg.errorCategory}
                                <br />
                                Message: {msg.technicalError}
                              </div>
                            </details>
                          )}
                        </div>

                        {/* Timestamp */}
                        <p className={`text-[9px] text-slate-400 font-bold uppercase tracking-widest ${isUser ? 'text-right' : 'text-left'}`}>
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {/* Loading / Writing Status Indicator Dots Animation */}
                {isLoading && (
                  <div className="flex gap-3 max-w-[85%] mr-auto">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm bg-slate-100 text-slate-400">
                      <Bot size={14} />
                    </div>
                    <div>
                      <div className="p-4 bg-white text-slate-500 border border-slate-100 rounded-2xl rounded-tl-none text-sm font-semibold flex items-center gap-2 shadow-xs">
                        <span>Escribiendo</span>
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Help & Suggestion Prompts */}
              {messages.length === 1 && (
                <div className="p-4 bg-slate-50 border-t border-b border-slate-100 shrink-0">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                    <HelpCircle size={14} /> Sugerencias de acción
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      onClick={() => handleSuggestion('Gasté 25.000 en hamburguesa hoy')}
                      className="text-left text-xs bg-white border border-slate-200 hover:border-emerald-300 p-2.5 rounded-xl font-semibold text-slate-600 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <span>"Gasté 25.000 en hamburguesa hoy"</span>
                      <ArrowRight size={12} className="text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
                    </button>
                    <button
                      onClick={() => handleSuggestion('Anota 12.000 de pasajes de bus')}
                      className="text-left text-xs bg-white border border-slate-200 hover:border-emerald-300 p-2.5 rounded-xl font-semibold text-slate-600 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <span>"Anota 12.000 de pasajes de bus"</span>
                      <ArrowRight size={12} className="text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
                    </button>
                    <button
                      onClick={() => handleSuggestion('¿Cuánto dinero me queda en el presupuesto?')}
                      className="text-left text-xs bg-white border border-slate-200 hover:border-emerald-300 p-2.5 rounded-xl font-semibold text-slate-600 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <span>"¿Cuánto dinero me queda en el presupuesto?"</span>
                      <ArrowRight size={12} className="text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
                    </button>
                  </div>
                </div>
              )}

              {/* Live Voice Recording Timer UI */}
              {isRecording && (
                <div className="px-5 py-3 bg-rose-50 border-t border-rose-100 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2.5 text-rose-700 text-xs font-bold">
                    <span className="w-2.5 h-2.5 bg-rose-600 rounded-full animate-ping mr-1" />
                    <span>Grabando nota de voz: {recordingTime}s</span>
                  </div>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-wide rounded-xl transition-all shadow-md shadow-rose-100 cursor-pointer"
                  >
                    Detener y Adjuntar
                  </button>
                </div>
              )}

              {/* Local Attached File Preview Card */}
              {attachedFile && (
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
                    {attachedFile.type.startsWith('image/') ? (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                        <img src={`data:${attachedFile.type};base64,${attachedFile.base64}`} alt="preview" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                        <FileAudio size={18} />
                      </div>
                    )}
                    <div className="truncate max-w-[220px]">
                      <p className="font-bold text-slate-800 truncate leading-tight">{attachedFile.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                        {attachedFile.type.startsWith('image/') ? 'Imagen' : 'Audio'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Eliminar archivo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}

              {/* Chat Input Area Form */}
              <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 shrink-0 flex items-center gap-2">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,audio/*"
                  className="hidden"
                />

                {/* Upload Button */}
                <button
                  type="button"
                  onClick={triggerUpload}
                  disabled={isLoading || isRecording}
                  className="p-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-500 hover:text-slate-800 rounded-2xl transition-all flex items-center justify-center shrink-0 cursor-pointer"
                  title="Adjuntar ticket o nota de voz"
                >
                  <Paperclip size={18} />
                </button>

                {/* Microphone Record Button */}
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isLoading || attachedFile !== null}
                    className="p-3 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 disabled:opacity-50 rounded-2xl transition-all flex items-center justify-center shrink-0 cursor-pointer"
                    title="Grabar nota de voz"
                  >
                    <Mic size={18} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="p-3 bg-rose-600 text-white rounded-2xl animate-pulse transition-all flex items-center justify-center shrink-0 cursor-pointer"
                    title="Detener grabación"
                  >
                    <MicOff size={18} />
                  </button>
                )}

                {/* Text Message Input */}
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    attachedFile 
                      ? "Añadir comentario opcional..." 
                      : "Mensaje o graba un gasto..."
                  }
                  disabled={isLoading || isRecording}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-medium outline-none focus:bg-white focus:border-emerald-500 transition-all disabled:opacity-50"
                />

                {/* Submit Send Button */}
                <button
                  type="submit"
                  disabled={isLoading || isRecording || (!input.trim() && !attachedFile)}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-300 text-white p-3.5 rounded-2xl shadow-md shadow-emerald-50 transition-all active:scale-95 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
