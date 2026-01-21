import { useEffect } from 'react';
import { Book, Download, FileJson } from 'lucide-react';
import { Recorder } from './components/Recorder';
import { Timeline } from './components/Timeline';
import { useMemoryStore } from './store/memoryStore';
import { exportToPDF, exportToJSON } from './utils/exporter';

function App() {
  const { addMemory, loadMemories } = useMemoryStore();

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  const handleExportPDF = async () => {
    const memories = useMemoryStore.getState().memories;
    if (memories.length > 0) {
      await exportToPDF(memories);
    } else {
      alert('Adicione algumas memórias antes de exportar.');
    }
  };

  const handleExportJSON = () => {
    const memories = useMemoryStore.getState().memories;
    if (memories.length > 0) {
      exportToJSON(memories);
    } else {
      alert('Adicione algumas memórias antes de exportar.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <Book className="w-6 h-6" />
            <h1 className="text-xl font-bold text-slate-900">Minha Biografia</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
              title="Exportar como JSON"
            >
              <FileJson size={18} />
              <span className="hidden sm:inline">JSON</span>
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
              title="Exportar como PDF"
            >
              <Download size={18} />
              <span className="hidden sm:inline">PDF</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-12">
        <section className="space-y-4 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900">
            Registre suas memórias
          </h2>
          <p className="text-slate-600">
            Clique no microfone para começar a contar sua história.
            Nós transformaremos sua voz em texto e organizaremos tudo para você.
          </p>
        </section>

        <section>
          <Recorder onSave={(text) => addMemory(text)} />
        </section>

        <section>
          <div className="flex items-center gap-4 mb-6">
            <h3 className="text-lg font-semibold text-slate-900">Linha do Tempo</h3>
            <div className="h-px flex-1 bg-slate-200"></div>
          </div>
          <Timeline />
        </section>
      </main>
    </div>
  );
}

export default App;
