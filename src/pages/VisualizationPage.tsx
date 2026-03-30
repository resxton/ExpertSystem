import { GitBranch, Construction } from 'lucide-react';
import { useStore } from '../store/useStore';

/**
 * TODO: Визуализация дерева решений
 *
 * Данные для рендеринга доступны через getActiveKB():
 *   - kb.rules  — список правил с условиями и действиями
 *   - kb.facts  — список фактов (входные, промежуточные, целевые)
 *
 * Рекомендуемые библиотеки:
 *   - react-flow       (npm install reactflow)
 *   - d3               (npm install d3)
 *   - @xyflow/react    (npm install @xyflow/react)
 *
 * Алгоритм построения дерева:
 *   1. Начать от целевых фактов (isGoal=true)
 *   2. Найти правила, чьё action.factName совпадает с целевым фактом
 *   3. Для каждого условия (condition.factName) рекурсивно найти правила
 *   4. Листья — входные факты (isInput=true)
 *
 * InferenceEngine.run() возвращает trace[] с трассой вывода —
 * её можно использовать для подсветки "активных" узлов после консультации.
 */

export function VisualizationPage() {
  const { getActiveKB } = useStore();
  const kb = getActiveKB();

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  const tiers = [
    { label: 'Входные факты', count: kb.facts.filter((f) => f.isInput).length, color: 'bg-blue-100 text-blue-700' },
    { label: 'Промежуточные факты', count: kb.facts.filter((f) => !f.isInput && !f.isGoal).length, color: 'bg-violet-100 text-violet-700' },
    { label: 'Целевые факты', count: kb.facts.filter((f) => f.isGoal).length, color: 'bg-green-100 text-green-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Дерево решений</h2>
        <p className="text-sm text-gray-500 mt-1">Визуализация цепочек правил вывода.</p>
      </div>

      {/* Placeholder */}
      <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto">
          <Construction size={30} className="text-gray-400" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-600">Визуализация в разработке</p>
          <p className="text-sm text-gray-400 mt-1">
            Здесь будет интерактивное дерево решений на основе правил базы знаний.
          </p>
        </div>
        <div className="flex justify-center gap-4 pt-2">
          {tiers.map((t) => (
            <div key={t.label} className={`rounded-lg px-4 py-2 text-sm font-medium ${t.color}`}>
              {t.count} × {t.label}
            </div>
          ))}
        </div>
      </div>

      {/* Raw graph data preview */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <GitBranch size={15} /> Граф зависимостей (JSON)
        </h3>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 overflow-auto max-h-96">
          <pre className="text-xs text-gray-600">
            {JSON.stringify(
              {
                nodes: kb.facts.map((f) => ({
                  id: f.name,
                  label: f.displayName,
                  type: f.isGoal ? 'goal' : f.isInput ? 'input' : 'derived',
                })),
                edges: kb.rules.flatMap((r) =>
                  r.conditions.map((c) => ({
                    from: c.factName,
                    to: r.action.factName,
                    rule: r.name,
                    priority: r.priority,
                  })),
                ),
              },
              null,
              2,
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}
