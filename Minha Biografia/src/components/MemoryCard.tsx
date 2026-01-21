import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Trash2, Calendar, Tag, Pencil, Save, X, Mic, MicOff } from 'lucide-react';
import type { Memory } from '../store/memoryStore';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { clsx } from 'clsx';

interface MemoryCardProps {
    memory: Memory;
    onDelete: (id: string) => void;
    onUpdate: (id: string, text: string) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onDelete, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(memory.text);
    const {
        isListening,
        transcript,
        startListening,
        stopListening,
        resetTranscript,
        error
    } = useSpeechRecognition();

    // Append transcript to editText when it changes
    useEffect(() => {
        if (transcript) {
            setEditText(prev => {
                // If the previous text doesn't end with whitespace, add a space
                const separator = prev.trim().length > 0 && !/\s$/.test(prev) ? ' ' : '';
                return prev + separator + transcript;
            });
            // We don't reset transcript here immediately to avoid loops, 
            // but we should reset it after appending if we want to support continuous appending chunks.
            // However, useSpeechRecognition accumulates transcript. 
            // Let's rely on the fact that we are appending the *difference* or just syncing?
            // Actually, useSpeechRecognition returns the *full* transcript of the current session.
            // So we should probably only append when the session ends or handle it differently.

            // Better approach for "Append":
            // When recording starts, we keep the "base" text.
            // The displayed text is base + transcript.
            // When recording stops, we commit base + transcript to base.
        }
    }, [transcript]);

    // Refined approach for audio appending
    const [baseText, setBaseText] = useState(memory.text);

    // Sync local state when memory prop changes (unless editing)
    useEffect(() => {
        if (!isEditing) {
            setEditText(memory.text);
            setBaseText(memory.text);
        }
    }, [memory.text, isEditing]);

    // When transcript updates, update the view
    useEffect(() => {
        if (isListening) {
            const separator = baseText.trim().length > 0 && !/\s$/.test(baseText) ? ' ' : '';
            setEditText(baseText + separator + transcript);
        }
    }, [transcript, isListening, baseText]);

    // When listening stops, commit the transcript to baseText
    useEffect(() => {
        if (!isListening && transcript) {
            const separator = baseText.trim().length > 0 && !/\s$/.test(baseText) ? ' ' : '';
            setBaseText(prev => prev + separator + transcript);
            resetTranscript();
        }
    }, [isListening, transcript, baseText, resetTranscript]);


    const handleSave = () => {
        onUpdate(memory.id, editText);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditText(memory.text);
        setBaseText(memory.text);
        if (isListening) stopListening();
        resetTranscript();
    };

    const toggleRecording = () => {
        if (isListening) {
            stopListening();
        } else {
            // Update base text to current edit text before starting
            setBaseText(editText);
            startListening();
        }
    };

    return (
        <div className="relative pl-8 group">
            {/* Dot on timeline */}
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>

            <div className={clsx(
                "bg-white p-6 rounded-xl shadow-sm border border-slate-100 transition-all",
                isEditing ? "ring-2 ring-blue-100 shadow-md" : "hover:shadow-md"
            )}>
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar size={14} />
                        <time dateTime={memory.date}>
                            {format(new Date(memory.date), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                        </time>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${memory.type === 'professional' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                            {memory.type === 'professional' ? 'Profissional' : 'Pessoal'}
                        </span>
                    </div>

                    <div className="flex gap-1">
                        {!isEditing && (
                            <>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="text-slate-400 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                    title="Editar memória"
                                >
                                    <Pencil size={16} />
                                </button>
                                <button
                                    onClick={() => onDelete(memory.id)}
                                    className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                                    title="Excluir memória"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {isEditing ? (
                    <div className="space-y-4">
                        <textarea
                            value={editText}
                            onChange={(e) => {
                                setEditText(e.target.value);
                                setBaseText(e.target.value);
                            }}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none min-h-[100px] text-slate-700 resize-y"
                            placeholder="Edite sua memória..."
                        />

                        {error && (
                            <div className="text-xs text-red-500">
                                Erro no microfone: {error}
                            </div>
                        )}

                        <div className="flex justify-between items-center">
                            <button
                                onClick={toggleRecording}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors",
                                    isListening
                                        ? "bg-red-100 text-red-600 hover:bg-red-200"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                )}
                                title="Adicionar áudio"
                            >
                                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                                {isListening ? 'Parar Gravação' : 'Adicionar Áudio'}
                            </button>

                            <div className="flex gap-2">
                                <button
                                    onClick={handleCancel}
                                    className="flex items-center gap-1 px-3 py-1.5 text-slate-500 hover:bg-slate-100 rounded-lg text-sm transition-colors"
                                >
                                    <X size={16} />
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm transition-colors shadow-sm"
                                >
                                    <Save size={16} />
                                    Salvar
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                            {memory.text}
                        </p>

                        {memory.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {memory.tags.map(tag => (
                                    <span key={tag} className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded">
                                        <Tag size={10} />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
