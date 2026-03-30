import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Fact, FactType } from '../types';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';

const emptyFact = (): Omit<Fact, 'id'> => ({
  name: '',
  displayName: '',
  description: '',
  type: 'string',
  possibleValues: [],
  isGoal: false,
  isInput: false,
});

export function FactsPage() {
  const { getActiveKB, addFact, updateFact, deleteFact } = useStore();
  const kb = getActiveKB();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<Omit<Fact, 'id'>>(emptyFact());
  const [valuesText, setValuesText] = useState('');

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  const startNew = () => {
    setDraft(emptyFact());
    setValuesText('');
    setEditing('new');
  };

  const startEdit = (fact: Fact) => {
    setDraft({ ...fact });
    setValuesText((fact.possibleValues ?? []).join(', '));
    setEditing(fact.id);
  };

  const handleSave = () => {
    if (!draft.name.trim() || !draft.displayName.trim()) {
      alert('Укажите системное имя и отображаемое название.');
      return;
    }
    const values = valuesText.split(',').map((v) => v.trim()).filter(Boolean);
    const factData = { ...draft, possibleValues: values };
    if (editing === 'new') {
      addFact(factData);
    } else if (editing) {
      updateFact(editing, factData);
    }
    setEditing(null);
  };

  const inputFacts = kb.facts.filter((f) => f.isInput);
  const derivedFacts = kb.facts.filter((f) => !f.isInput && !f.isGoal);
  const goalFacts = kb.facts.filter((f) => f.isGoal);

  const FactRow = ({ fact }: { fact: Fact }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-2 font-mono text-sm text-gray-700">{fact.name}</td>
      <td className="px-4 py-2 text-sm text-gray-800">{fact.displayName}</td>
      <td className="px-4 py-2 text-sm text-gray-500">
        {(fact.possibleValues ?? []).length > 0
          ? (fact.possibleValues!).map((v) => (
              <span key={v} className="inline-block bg-gray-100 text-gray-600 text-xs rounded px-1.5 py-0.5 mr-1 mb-0.5">{v}</span>
            ))
          : <span className="text-gray-300">—</span>
        }
      </td>
      <td className="px-4 py-2 text-center">
        <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5">{fact.type}</span>
      </td>
      <td className="px-4 py-2 text-center">
        {fact.isGoal ? <Check size={14} className="text-green-500 mx-auto" /> : null}
      </td>
      <td className="px-4 py-2">
        <div className="flex gap-1 justify-end">
          <button onClick={() => startEdit(fact)} className="p-1.5 rounded hover:bg-indigo-50 text-gray-400 hover:text-indigo-600">
            <Pencil size={13} />
          </button>
          <button
            onClick={() => { if (confirm(`Удалить факт "${fact.name}"?`)) deleteFact(fact.id); }}
            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );

  const FactSection = ({ title, facts, color }: { title: string; facts: Fact[]; color: string }) =>
    facts.length === 0 ? null : (
      <>
        <tr>
          <td colSpan={6} className={`px-4 py-1.5 text-xs font-semibold uppercase tracking-wide ${color}`}>
            {title} ({facts.length})
          </td>
        </tr>
        {facts.map((f) => <FactRow key={f.id} fact={f} />)}
      </>
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Факты</h2>
          <p className="text-sm text-gray-500">{kb.facts.length} фактов</p>
        </div>
        <button
          onClick={startNew}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus size={15} /> Добавить факт
        </button>
      </div>

      {/* Edit form */}
      {editing !== null && (
        <div className="border border-indigo-200 bg-indigo-50/50 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">
              {editing === 'new' ? 'Новый факт' : 'Редактировать факт'}
            </h3>
            <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-gray-200 text-gray-500">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Системное имя (camelCase)</label>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="likesMath"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Отображаемое название</label>
              <input
                value={draft.displayName}
                onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                placeholder="Нравится математика"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Тип</label>
              <select
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as FactType })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <option value="string">string</option>
                <option value="number">number</option>
                <option value="boolean">boolean</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Возможные значения</label>
              <input
                value={valuesText}
                onChange={(e) => setValuesText(e.target.value)}
                placeholder="yes, no (через запятую)"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input type="checkbox" checked={draft.isInput} onChange={(e) => setDraft({ ...draft, isInput: e.target.checked })} className="accent-indigo-600" />
              Входной (задаётся пользователем)
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input type="checkbox" checked={draft.isGoal} onChange={(e) => setDraft({ ...draft, isGoal: e.target.checked })} className="accent-green-600" />
              Целевой (заключение)
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setEditing(null)} className="px-4 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Отмена</button>
            <button onClick={handleSave} className="px-4 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Сохранить</button>
          </div>
        </div>
      )}

      {/* Facts table */}
      <div className="rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Системное имя</th>
              <th className="text-left px-4 py-3 font-medium">Название</th>
              <th className="text-left px-4 py-3 font-medium">Значения</th>
              <th className="text-center px-4 py-3 font-medium">Тип</th>
              <th className="text-center px-4 py-3 font-medium">Цель</th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <FactSection title="Входные факты" facts={inputFacts} color="text-blue-600 bg-blue-50/50" />
            <FactSection title="Промежуточные факты" facts={derivedFacts} color="text-violet-600 bg-violet-50/50" />
            <FactSection title="Целевые факты (заключения)" facts={goalFacts} color="text-green-600 bg-green-50/50" />
            {kb.facts.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-400 text-sm">
                  Нет фактов — добавьте первый
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
