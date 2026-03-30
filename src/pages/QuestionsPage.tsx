import { useState } from 'react';
import { Plus, Pencil, Trash2, X, GripVertical } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Question, QuestionType } from '../types';

const emptyQuestion = (order: number): Omit<Question, 'id'> => ({
  text: '',
  factName: '',
  type: 'boolean',
  choices: [
    { label: 'Да', value: 'yes' },
    { label: 'Нет', value: 'no' },
  ],
  order,
});

export function QuestionsPage() {
  const { getActiveKB, addQuestion, updateQuestion, deleteQuestion } = useStore();
  const kb = getActiveKB();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<Omit<Question, 'id'>>(emptyQuestion(0));
  const [choicesText, setChoicesText] = useState('');

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  const sorted = [...kb.questions].sort((a, b) => a.order - b.order);

  const startNew = () => {
    const maxOrder = Math.max(0, ...kb.questions.map((q) => q.order));
    setDraft(emptyQuestion(maxOrder + 1));
    setChoicesText('Да:yes, Нет:no');
    setEditing('new');
  };

  const startEdit = (q: Question) => {
    setDraft({ ...q });
    setChoicesText((q.choices ?? []).map((c) => `${c.label}:${c.value}`).join(', '));
    setEditing(q.id);
  };

  const parseChoices = (text: string) =>
    text
      .split(',')
      .map((s) => {
        const [label, value] = s.split(':').map((x) => x.trim());
        return label && value ? { label, value } : null;
      })
      .filter(Boolean) as { label: string; value: string }[];

  const handleSave = () => {
    if (!draft.text.trim() || !draft.factName.trim()) {
      alert('Укажите текст вопроса и имя факта.');
      return;
    }
    const choices = parseChoices(choicesText);
    const qData = { ...draft, choices };
    if (editing === 'new') {
      addQuestion(qData);
    } else if (editing) {
      updateQuestion(editing, qData);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Вопросы</h2>
          <p className="text-sm text-gray-500">{kb.questions.length} вопросов для консультации</p>
        </div>
        <button
          onClick={startNew}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus size={15} /> Добавить вопрос
        </button>
      </div>

      {/* Edit form */}
      {editing !== null && (
        <div className="border border-violet-200 bg-violet-50/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">
              {editing === 'new' ? 'Новый вопрос' : 'Редактировать вопрос'}
            </h3>
            <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-gray-200 text-gray-500">
              <X size={16} />
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Текст вопроса</label>
            <textarea
              value={draft.text}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
              rows={2}
              placeholder="Нравится ли вам математика?"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-300"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Факт</label>
              <input
                list="q-fact-list"
                value={draft.factName}
                onChange={(e) => setDraft({ ...draft, factName: e.target.value })}
                placeholder="likesMath"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-300"
              />
              <datalist id="q-fact-list">
                {kb.facts.map((f) => <option key={f.id} value={f.name} />)}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Тип</label>
              <select
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as QuestionType })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                <option value="boolean">boolean (да/нет)</option>
                <option value="choice">choice (выбор)</option>
                <option value="text">text (текст)</option>
                <option value="number">number (число)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Порядок</label>
              <input
                type="number"
                value={draft.order}
                onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
              />
            </div>
          </div>

          {(draft.type === 'boolean' || draft.type === 'choice') && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Варианты ответа <span className="font-normal text-gray-400">(Метка:значение, через запятую)</span>
              </label>
              <input
                value={choicesText}
                onChange={(e) => setChoicesText(e.target.value)}
                placeholder="Да:yes, Нет:no"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button onClick={() => setEditing(null)} className="px-4 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Отмена</button>
            <button onClick={handleSave} className="px-4 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700">Сохранить</button>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-2">
        {sorted.map((q, idx) => (
          <div key={q.id} className="flex items-start gap-3 p-4 rounded-xl border border-gray-200 bg-white hover:border-gray-300 transition">
            <div className="flex items-center gap-2 text-gray-300 mt-0.5">
              <GripVertical size={16} />
              <span className="text-xs font-mono font-bold text-gray-400 w-5 text-right">{idx + 1}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800">{q.text}</p>
              <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                <span>Факт: <span className="font-mono text-indigo-600">{q.factName}</span></span>
                <span>Тип: {q.type}</span>
                {(q.choices ?? []).length > 0 && (
                  <span>
                    Ответы: {q.choices!.map((c) => (
                      <span key={c.value} className="inline-block bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 mr-1">{c.label}</span>
                    ))}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => startEdit(q)} className="p-1.5 rounded hover:bg-violet-50 text-gray-400 hover:text-violet-600">
                <Pencil size={13} />
              </button>
              <button
                onClick={() => { if (confirm(`Удалить вопрос?`)) deleteQuestion(q.id); }}
                className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
        {kb.questions.length === 0 && (
          <div className="text-center py-10 text-gray-400 text-sm rounded-xl border border-dashed border-gray-200">
            Вопросов нет — добавьте первый
          </div>
        )}
      </div>
    </div>
  );
}
