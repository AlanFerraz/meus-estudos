import { create } from 'zustand';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { extractDate } from '../utils/dateExtractor';

export interface Memory {
    id: string;
    text: string;
    date: string; // ISO string
    tags: string[];
    type: 'personal' | 'professional';
}

interface MemoryStore {
    memories: Memory[];
    isLoading: boolean;
    addMemory: (text: string, type?: 'personal' | 'professional') => Promise<void>;
    updateMemory: (id: string, text: string) => Promise<void>;
    deleteMemory: (id: string) => Promise<void>;
    loadMemories: () => Promise<void>;
}

const STORAGE_KEY = 'minha-biografia-memories';

export const useMemoryStore = create<MemoryStore>((set, get) => ({
    memories: [],
    isLoading: true,

    loadMemories: async () => {
        try {
            const stored = await idbGet<Memory[]>(STORAGE_KEY);
            if (stored) {
                // Sort by date descending
                const sorted = stored.sort((a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                );
                set({ memories: sorted, isLoading: false });
            } else {
                set({ isLoading: false });
            }
        } catch (error) {
            console.error('Failed to load memories:', error);
            set({ isLoading: false });
        }
    },

    addMemory: async (text: string, type = 'personal') => {
        const extractedDate = extractDate(text);
        const dateToUse = extractedDate || new Date();

        const newMemory: Memory = {
            id: crypto.randomUUID(),
            text,
            date: dateToUse.toISOString(),
            tags: [], // TODO: Auto-tagging logic
            type,
        };

        const currentMemories = get().memories;
        const updatedMemories = [newMemory, ...currentMemories].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        set({ memories: updatedMemories });
        await idbSet(STORAGE_KEY, updatedMemories);
        set({ memories: updatedMemories });
        await idbSet(STORAGE_KEY, updatedMemories);
    },

    updateMemory: async (id: string, text: string) => {
        const currentMemories = get().memories;
        const updatedMemories = currentMemories.map(m =>
            m.id === id ? { ...m, text } : m
        );

        set({ memories: updatedMemories });
        await idbSet(STORAGE_KEY, updatedMemories);
    },

    deleteMemory: async (id: string) => {
        const currentMemories = get().memories;
        const updatedMemories = currentMemories.filter(m => m.id !== id);

        set({ memories: updatedMemories });
        await idbSet(STORAGE_KEY, updatedMemories);
    },
}));
