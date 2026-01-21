import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { saveAs } from 'file-saver';
import type { Memory } from '../store/memoryStore';

// Helper to save file using File System Access API or fallback to file-saver
const saveFile = async (blob: Blob, filename: string, types: { description: string; accept: Record<string, string[]> }[]) => {
    try {
        // @ts-ignore - showSaveFilePicker is not yet in all TS definitions
        if ((window as any).showSaveFilePicker) {
            const handle = await (window as any).showSaveFilePicker({
                suggestedName: filename,
                types: types,
            });
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();
            return;
        }
        // Fallback
        saveAs(blob, filename);
    } catch (error: any) {
        // If user cancels the picker, do nothing
        if (error.name === 'AbortError') return;

        console.error('Save file failed:', error);
        // Fallback in case of error (except abort)
        saveAs(blob, filename);
    }
};

export const exportToPDF = async (memories: Memory[]) => {
    try {
        const module = await import('jspdf');
        const jsPDF = module.default || module.jsPDF;

        if (!jsPDF) {
            throw new Error('Failed to load jsPDF module');
        }

        const doc = new jsPDF();

        // Title
        doc.setFontSize(24);
        doc.setTextColor(33, 150, 243); // Blue
        doc.text('Minha Biografia', 20, 20);

        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`Gerado em: ${format(new Date(), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}`, 20, 30);

        let yPosition = 50;
        const pageHeight = doc.internal.pageSize.height;
        const margin = 20;
        const maxWidth = 170;

        memories.forEach((memory) => {
            // Check if we need a new page
            if (yPosition > pageHeight - 40) {
                doc.addPage();
                yPosition = 20;
            }

            // Date
            doc.setFontSize(10);
            doc.setTextColor(128);
            const dateStr = format(new Date(memory.date), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
            doc.text(dateStr, margin, yPosition);
            yPosition += 5;

            // Type tag
            doc.setFontSize(8);
            doc.setTextColor(memory.type === 'professional' ? 128 : 33, memory.type === 'professional' ? 0 : 150, memory.type === 'professional' ? 128 : 243);
            doc.text(memory.type === 'professional' ? '[Profissional]' : '[Pessoal]', margin, yPosition);
            yPosition += 7;

            // Content
            doc.setFontSize(12);
            doc.setTextColor(0);
            const splitText = doc.splitTextToSize(memory.text, maxWidth);
            doc.text(splitText, margin, yPosition);

            yPosition += (splitText.length * 7) + 15; // Line height + spacing
        });

        // Save using helper
        const pdfBlob = doc.output('blob');
        await saveFile(pdfBlob, 'minha-biografia.pdf', [{
            description: 'PDF Document',
            accept: { 'application/pdf': ['.pdf'] }
        }]);
    } catch (error) {
        console.error('Export failed:', error);
        alert('Erro ao exportar PDF. Verifique o console para mais detalhes.');
    }
};

export const exportToJSON = async (memories: Memory[]) => {
    try {
        const dataStr = JSON.stringify(memories, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
        await saveFile(blob, 'minha-biografia.json', [{
            description: 'JSON File',
            accept: { 'application/json': ['.json'] }
        }]);
    } catch (error) {
        console.error('Export JSON failed:', error);
        alert('Erro ao exportar JSON. Verifique o console para mais detalhes.');
    }
};
