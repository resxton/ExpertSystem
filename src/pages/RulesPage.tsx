import { useState } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search, Tag } from 'lucide-react';
import { useStore } from '../store/useStore';
import { RuleEditor } from '../components/RuleEditor';
import type { Rule } from '../types';
import { OPERATOR_LABELS } from '../types';
import clsx from 'clsx';

export function RulesPage() {
  const { getActiveKB, deleteRule, toggleRule } = useStore();
  const kb = getActiveKB();
  const [editingRule, setEditingRule] = useState<Rule | null | 'new'>(null);
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('');

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  const allTags = Array.from(new Set(kb.rules.flatMap((r) => r.tags ?? [])));

  const filtered = kb.rules.filter((r) => {
    const matchSearch =
      !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.action.factName.toLowerCase().includes(search.toLowerCase()) ||
      r.action.value.toLowerCase().includes(search.toLowerCase());
    const matchTag = !filterTag || (r.tags ?? []).includes(filterTag);
    return matchSearch && matchTag;
  });

  const sorted = [...filtered].sort((a, b) => b.priority - a.priority);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Правила</h2>
          <p className="text-sm text-gray-500">{kb.rules.length} правил в базе</p>
        </div>
        <button
          onClick={() => setEditingRule('new')}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus size={15} /> Добавить правило
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию или действию..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <select
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <option value="">Все теги</option>
          {allTags.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Rules table */}
      <div className="rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Название / Условия</th>
              <th className="text-left px-4 py-3 font-medium">Действие</th>
              <th className="text-center px-4 py-3 font-medium w-20">Пр-т</th>
              <th className="text-center px-4 py-3 font-medium w-20">Статус</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((rule) => (
              <tr key={rule.id} className={clsx('hover:bg-gray-50', !rule.enabled && 'opacity-50')}>
                <td className="px-4 py-3 max-w-xs">
                  <p className="font-medium text-gray-800 truncate">{rule.name}</p>
                  <div className="mt-1 space-y-0.5">
                    {rule.conditions.map((c, i) => (
                      <span key={c.id} className="text-xs text-gray-500 block">
                        {i > 0 && (
                          <span className="text-indigo-400 font-semibold mr-1">
                            {rule.conditionLogic}
                          </span>
                        )}
                        <span className="font-mono">{c.factName}</span>
                        {' '}<span className="text-orange-500">{OPERATOR_LABELS[c.operator]}</span>{' '}
                        <span className="text-green-600">"{c.value}"</span>
                      </span>
                    ))}
                  </div>
                  {(rule.tags ?? []).length > 0 && (
                    <div className="mt-1 flex gap-1 flex-wrap">
                      {rule.tags!.map((t) => (
                        <span key={t} className="inline-flex items-center gap-0.5 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                          <Tag size={10} />{t}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-700">
                  <span>{rule.action.factName}</span>
                  {' = '}
                  <span className="text-indigo-600 font-semibold">"{rule.action.value}"</span>
                </td>
                <td className="px-4 py-3 text-center text-gray-500">{rule.priority}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => toggleRule(rule.id)}>
                    {rule.enabled
                      ? <ToggleRight size={20} className="text-green-500 mx-auto" />
                      : <ToggleLeft size={20} className="text-gray-400 mx-auto" />}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button
                      onClick={() => setEditingRule(rule)}
                      className="p-1.5 rounded hover:bg-indigo-50 text-gray-400 hover:text-indigo-600"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Удалить правило "${rule.name}"?`)) deleteRule(rule.id);
                      }}
                      className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400 text-sm">
                  Правила не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editingRule !== null && (
        <RuleEditor
          rule={editingRule === 'new' ? null : editingRule}
          facts={kb.facts}
          onClose={() => setEditingRule(null)}
        />
      )}
    </div>
  );
}
