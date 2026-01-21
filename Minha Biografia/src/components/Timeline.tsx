import React from 'react';
import { useMemoryStore } from '../store/memoryStore';
import { MemoryCard } from './MemoryCard';

export const Timeline: React.FC = () => {
    const { memories, deleteMemory, updateMemory } = useMemoryStore();

    if (memories.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-slate-400">Nenhuma memória gravada ainda.</p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-3xl mx-auto py-8 px-4">
            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8">
                {memories.map((memory) => (
                    <MemoryCard
                        key={memory.id}
                        memory={memory}
                        onDelete={deleteMemory}
                        onUpdate={updateMemory}
                    />
                ))}
            </div>
        </div>
    );
};
