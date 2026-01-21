import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Save, Trash2, Settings } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { clsx } from 'clsx';
import { MicrophoneTester } from './MicrophoneTester';

interface RecorderProps {
    onSave: (text: string) => void;
}

export const Recorder: React.FC<RecorderProps> = ({ onSave }) => {
    const {
        isListening,
        transcript,
        startListening,
        stopListening,
        resetTranscript,
        error,
        isSupported
    } = useSpeechRecognition();

    const [localTranscript, setLocalTranscript] = useState('');
    const [showTester, setShowTester] = useState(false);

    useEffect(() => {
        if (transcript) {
            setLocalTranscript(transcript);
        }
    }, [transcript]);

    const handleToggleRecording = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const handleSave = () => {
        if (localTranscript.trim()) {
            onSave(localTranscript);
            resetTranscript();
            setLocalTranscript('');
        }
    };

    const handleClear = () => {
        resetTranscript();
        setLocalTranscript('');
        if (isListening) stopListening();
    };

    if (!isSupported) {
        return (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg">
                Seu navegador não suporta reconhecimento de voz. Por favor, use o Google Chrome ou Microsoft Edge.
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg border border-slate-100">
            <div className="flex justify-end mb-4">
                <button
                    onClick={() => setShowTester(!showTester)}
                    className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm transition-colors"
                >
                    <Settings size={16} />
                    {showTester ? 'Ocultar Teste' : 'Testar Microfone'}
                </button>
            </div>

            {showTester && (
                <div className="mb-6 animate-in fade-in slide-in-from-top-2">
                    <MicrophoneTester />
                </div>
            )}

            <div className="flex flex-col items-center gap-6">
                {error && (
                    <div className="w-full p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm text-center">
                        Erro no reconhecimento de voz: {error}
                        {error === 'not-allowed' && ' (Verifique se o microfone está permitido)'}
                        {error === 'no-speech' && ' (Nenhuma fala detectada)'}
                    </div>
                )}
                <div className="relative">
                    {isListening && (
                        <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-20"></div>
                    )}
                    <button
                        onClick={handleToggleRecording}
                        className={clsx(
                            "relative z-10 p-6 rounded-full transition-all duration-300 transform hover:scale-105",
                            isListening
                                ? "bg-red-500 hover:bg-red-600 text-white shadow-red-200"
                                : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200"
                        )}
                    >
                        {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                    </button>
                </div>

                <div className="text-center">
                    <h3 className="text-lg font-semibold text-slate-800">
                        {isListening ? 'Ouvindo...' : 'Toque para gravar'}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                        Conte sua história e ela será transformada em texto.
                    </p>
                </div>

                <div className="w-full min-h-[150px] p-4 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                    {localTranscript || <span className="text-slate-400 italic">O texto transcrito aparecerá aqui...</span>}
                </div>

                <div className="flex gap-4 w-full">
                    <button
                        onClick={handleClear}
                        disabled={!localTranscript}
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Trash2 size={20} />
                        Limpar
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!localTranscript}
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-100 transition-all"
                    >
                        <Save size={20} />
                        Salvar Memória
                    </button>
                </div>
            </div>
        </div>
    );
};
