import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { KnowledgeBase, Rule, Fact, Question } from '../types';
import { defaultKnowledgeBase } from '../data/defaultKnowledgeBase';

interface AppState {
  knowledgeBases: KnowledgeBase[];
  activeKBId: string;

  // KB actions
  setActiveKB: (id: string) => void;
  createKB: (kb: Pick<KnowledgeBase, 'name' | 'description'>) => string;
  updateKBMeta: (id: string, meta: Pick<KnowledgeBase, 'name' | 'description'>) => void;
  deleteKB: (id: string) => void;
  importKB: (kb: KnowledgeBase) => void;

  // Rule actions
  addRule: (rule: Omit<Rule, 'id'>) => void;
  updateRule: (ruleId: string, updates: Partial<Omit<Rule, 'id'>>) => void;
  deleteRule: (ruleId: string) => void;
  toggleRule: (ruleId: string) => void;

  // Fact actions
  addFact: (fact: Omit<Fact, 'id'>) => void;
  updateFact: (factId: string, updates: Partial<Omit<Fact, 'id'>>) => void;
  deleteFact: (factId: string) => void;

  // Question actions
  addQuestion: (question: Omit<Question, 'id'>) => void;
  updateQuestion: (questionId: string, updates: Partial<Omit<Question, 'id'>>) => void;
  deleteQuestion: (questionId: string) => void;

  // Helpers
  getActiveKB: () => KnowledgeBase | undefined;
}

const now = () => new Date().toISOString();

const updateKB = (
  state: AppState,
  id: string,
  updater: (kb: KnowledgeBase) => KnowledgeBase,
): Pick<AppState, 'knowledgeBases'> => ({
  knowledgeBases: state.knowledgeBases.map((kb) =>
    kb.id === id ? updater(kb) : kb,
  ),
});

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      knowledgeBases: [defaultKnowledgeBase],
      activeKBId: defaultKnowledgeBase.id,

      getActiveKB: () =>
        get().knowledgeBases.find((kb) => kb.id === get().activeKBId),

      setActiveKB: (id) => set({ activeKBId: id }),

      createKB: (meta) => {
        const id = uuidv4();
        const kb: KnowledgeBase = {
          id,
          ...meta,
          facts: [],
          questions: [],
          rules: [],
          createdAt: now(),
          updatedAt: now(),
          version: '1.0.0',
        };
        set((s) => ({
          knowledgeBases: [...s.knowledgeBases, kb],
          activeKBId: id,
        }));
        return id;
      },

      updateKBMeta: (id, meta) =>
        set((s) =>
          updateKB(s, id, (kb) => ({ ...kb, ...meta, updatedAt: now() })),
        ),

      deleteKB: (id) =>
        set((s) => {
          const remaining = s.knowledgeBases.filter((kb) => kb.id !== id);
          return {
            knowledgeBases: remaining,
            activeKBId:
              s.activeKBId === id
                ? (remaining[0]?.id ?? '')
                : s.activeKBId,
          };
        }),

      importKB: (kb) =>
        set((s) => {
          const existing = s.knowledgeBases.find((k) => k.id === kb.id);
          if (existing) {
            return {
              knowledgeBases: s.knowledgeBases.map((k) =>
                k.id === kb.id ? { ...kb, updatedAt: now() } : k,
              ),
              activeKBId: kb.id,
            };
          }
          return {
            knowledgeBases: [...s.knowledgeBases, kb],
            activeKBId: kb.id,
          };
        }),

      // Rules
      addRule: (rule) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            rules: [...kb.rules, { ...rule, id: uuidv4() }],
            updatedAt: now(),
          })),
        ),

      updateRule: (ruleId, updates) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            rules: kb.rules.map((r) =>
              r.id === ruleId ? { ...r, ...updates } : r,
            ),
            updatedAt: now(),
          })),
        ),

      deleteRule: (ruleId) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            rules: kb.rules.filter((r) => r.id !== ruleId),
            updatedAt: now(),
          })),
        ),

      toggleRule: (ruleId) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            rules: kb.rules.map((r) =>
              r.id === ruleId ? { ...r, enabled: !r.enabled } : r,
            ),
            updatedAt: now(),
          })),
        ),

      // Facts
      addFact: (fact) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            facts: [...kb.facts, { ...fact, id: uuidv4() }],
            updatedAt: now(),
          })),
        ),

      updateFact: (factId, updates) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            facts: kb.facts.map((f) =>
              f.id === factId ? { ...f, ...updates } : f,
            ),
            updatedAt: now(),
          })),
        ),

      deleteFact: (factId) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            facts: kb.facts.filter((f) => f.id !== factId),
            updatedAt: now(),
          })),
        ),

      // Questions
      addQuestion: (question) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            questions: [...kb.questions, { ...question, id: uuidv4() }],
            updatedAt: now(),
          })),
        ),

      updateQuestion: (questionId, updates) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            questions: kb.questions.map((q) =>
              q.id === questionId ? { ...q, ...updates } : q,
            ),
            updatedAt: now(),
          })),
        ),

      deleteQuestion: (questionId) =>
        set((s) =>
          updateKB(s, s.activeKBId, (kb) => ({
            ...kb,
            questions: kb.questions.filter((q) => q.id !== questionId),
            updatedAt: now(),
          })),
        ),
    }),
    {
      name: 'expert-system-storage',
    },
  ),
);
