import React, { useEffect, useRef, useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';

export const MicrophoneTester: React.FC = () => {
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [volume, setVolume] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const audioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    useEffect(() => {
        const getDevices = async () => {
            try {
                // Request permission first to get labels
                await navigator.mediaDevices.getUserMedia({ audio: true });

                const devices = await navigator.mediaDevices.enumerateDevices();
                const audioInputs = devices.filter(device => device.kind === 'audioinput');
                setDevices(audioInputs);

                if (audioInputs.length > 0) {
                    setSelectedDeviceId(audioInputs[0].deviceId);
                }
            } catch (err) {
                console.error('Error listing devices:', err);
                setError('Permissão de microfone necessária para listar dispositivos.');
            }
        };

        getDevices();

        return () => {
            stopStream();
        };
    }, []);

    useEffect(() => {
        if (selectedDeviceId) {
            startStream(selectedDeviceId);
        }
    }, [selectedDeviceId]);

    const stopStream = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
    };

    const startStream = async (deviceId: string) => {
        stopStream();
        setError(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { deviceId: { exact: deviceId } }
            });
            streamRef.current = stream;

            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;

            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            analyserRef.current = analyser;

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            const updateVolume = () => {
                analyser.getByteFrequencyData(dataArray);
                const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
                setVolume(Math.min(100, (average / 128) * 100)); // Normalize roughly to 0-100
                animationFrameRef.current = requestAnimationFrame(updateVolume);
            };

            updateVolume();
        } catch (err) {
            console.error('Error starting stream:', err);
            setError('Erro ao acessar o microfone selecionado.');
        }
    };

    return (
        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
            <h4 className="font-medium text-slate-700 flex items-center gap-2">
                <Volume2 size={18} />
                Testar Microfone
            </h4>

            {error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                    {error}
                </div>
            )}

            <div className="space-y-2">
                <label className="text-sm text-slate-600">Selecione o dispositivo:</label>
                <select
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-md text-sm bg-white"
                >
                    {devices.map(device => (
                        <option key={device.deviceId} value={device.deviceId}>
                            {device.label || `Microfone ${device.deviceId.slice(0, 5)}...`}
                        </option>
                    ))}
                </select>
            </div>

            <div className="space-y-1">
                <div className="text-xs text-slate-500 flex justify-between">
                    <span>Nível de entrada</span>
                    <span>{Math.round(volume)}%</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-green-500 transition-all duration-75"
                        style={{ width: `${volume}%` }}
                    ></div>
                </div>
            </div>

            <p className="text-xs text-slate-500">
                Nota: O reconhecimento de voz usará o microfone padrão do sistema.
                Certifique-se de definir o dispositivo desejado como padrão nas configurações do seu computador.
            </p>
        </div>
    );
};
