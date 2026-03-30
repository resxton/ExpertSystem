import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useStore } from '../store/useStore';
import type { Rule, Fact, Condition, OperatorType, ConditionLogic } from '../types';
import { OPERATOR_LABELS } from '../types';

interface Props {
  rule: Rule | null;
  facts: Fact[];
  onClose: () => void;
}

const OPERATORS: OperatorType[] = ['eq', 'neq', 'gt', 'lt', 'gte', 'lte', 'contains'];

const emptyCondition = (): Condition => ({
  id: uuidv4(),
  factName: '',
  operator: 'eq',
  value: '',
});

export function RuleEditor({ rule, facts, onClose }: Props) {
  const { addRule, updateRule } = useStore();
  const isNew = rule === null;

  const [name, setName] = useState(rule?.name ?? '');
  const [description, setDescription] = useState(rule?.description ?? '');
  const [conditionLogic, setConditionLogic] = useState<ConditionLogic>(rule?.conditionLogic ?? 'AND');
  const [conditions, setConditions] = useState<Condition[]>(
    rule?.conditions.length ? rule.conditions : [emptyCondition()],
  );
  const [actionFact, setActionFact] = useState(rule?.action.factName ?? '');
  const [actionValue, setActionValue] = useState(rule?.action.value ?? '');
  const [priority, setPriority] = useState(rule?.priority ?? 50);
  const [enabled, setEnabled] = useState(rule?.enabled ?? true);
  const [tags, setTags] = useState((rule?.tags ?? []).join(', '));

  const addCondition = () => setConditions((cs) => [...cs, emptyCondition()]);

  const removeCondition = (id: string) =>
    setConditions((cs) => cs.filter((c) => c.id !== id));

  const updateCondition = (id: string, patch: Partial<Condition>) =>
    setConditions((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const handleSave = () => {
    if (!name.trim() || !actionFact.trim() || !actionValue.trim()) {
      alert('Укажите название, факт-результат и значение.');
      return;
    }
    const validConditions = conditions.filter((c) => c.factName && c.value);
    if (validConditions.length === 0) {
      alert('Добавьте хотя бы одно условие.');
      return;
    }
    const ruleData: Omit<Rule, 'id'> = {
      name: name.trim(),
      description: description.trim() || undefined,
      conditionLogic,
      conditions: validConditions,
      action: { factName: actionFact.trim(), value: actionValue.trim() },
      priority,
      enabled,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    };
    if (isNew) {
      addRule(ruleData);
    } else {
      updateRule(rule!.id, ruleData);
    }
    onClose();
  };

  const factNames = facts.map((f) => f.name);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-gray-900 text-lg">
            {isNew ? 'Новое правило' : 'Редактировать правило'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Например: Технический склад — математика + логика"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Описание <span className="text-gray-400 font-normal">(необязательно)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Conditions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Условия</label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Логика:</span>
                <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
                  {(['AND', 'OR'] as ConditionLogic[]).map((l) => (
                    <button
                      key={l}
                      onClick={() => setConditionLogic(l)}
                      className={`px-3 py-1 font-medium transition ${conditionLogic === l ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {conditions.map((cond, idx) => (
                <div key={cond.id} className="flex items-center gap-2">
                  {idx > 0 && (
                    <span className="text-xs font-bold text-indigo-500 w-6 text-center">
                      {conditionLogic}
                    </span>
                  )}
                  {idx === 0 && <span className="text-xs text-gray-400 w-6 text-center">ЕСЛИ</span>}

                  {/* Fact */}
                  <input
                    list={`facts-list-${cond.id}`}
                    value={cond.factName}
                    onChange={(e) => updateCondition(cond.id, { factName: e.target.value })}
                    placeholder="Имя факта"
                    className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  <datalist id={`facts-list-${cond.id}`}>
                    {factNames.map((n) => <option key={n} value={n} />)}
                  </datalist>

                  {/* Operator */}
                  <select
                    value={cond.operator}
                    onChange={(e) => updateCondition(cond.id, { operator: e.target.value as OperatorType })}
                    className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    {OPERATORS.map((op) => (
                      <option key={op} value={op}>{OPERATOR_LABELS[op]}</option>
                    ))}
                  </select>

                  {/* Value */}
                  <input
                    value={cond.value}
                    onChange={(e) => updateCondition(cond.id, { value: e.target.value })}
                    placeholder="Значение"
                    className="w-28 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />

                  <button
                    onClick={() => removeCondition(cond.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                    disabled={conditions.length === 1}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addCondition}
              className="mt-2 flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800"
            >
              <Plus size={12} /> Добавить условие
            </button>
          </div>

          {/* Action */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Действие <span className="text-gray-400 font-normal">(ТО)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                list="action-fact-list"
                value={actionFact}
                onChange={(e) => setActionFact(e.target.value)}
                placeholder="Имя факта-результата"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <datalist id="action-fact-list">
                {factNames.map((n) => <option key={n} value={n} />)}
              </datalist>
              <span className="text-gray-400">=</span>
              <input
                value={actionValue}
                onChange={(e) => setActionValue(e.target.value)}
                placeholder="Значение"
                className="w-36 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>

          {/* Priority & Tags */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Приоритет</label>
              <input
                type="number"
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <p className="text-xs text-gray-400 mt-1">Выше = сработает раньше</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Теги</label>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="tier1, conclusion, ..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <p className="text-xs text-gray-400 mt-1">Через запятую</p>
            </div>
          </div>

          {/* Enabled */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span className="text-sm font-medium text-gray-700">Правило активно</span>
          </label>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Отмена
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            {isNew ? 'Создать' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}
