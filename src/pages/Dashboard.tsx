import { Link } from 'react-router-dom';
import { BookOpen, HelpCircle, ListChecks, MessageSquare, ArrowUpDown } from 'lucide-react';
import { useStore } from '../store/useStore';

export function Dashboard() {
  const { getActiveKB } = useStore();
  const kb = getActiveKB();

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  const enabledRules = kb.rules.filter((r) => r.enabled).length;
  const inputFacts = kb.facts.filter((f) => f.isInput).length;
  const goalFacts = kb.facts.filter((f) => f.isGoal).length;

  const cards = [
    { label: 'Факты',    count: kb.facts.length,     sub: `${inputFacts} входных · ${goalFacts} целевых`,     to: '/facts',     icon: BookOpen,    color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { label: 'Вопросы', count: kb.questions.length,  sub: 'для консультации',                                 to: '/questions', icon: HelpCircle,  color: 'bg-violet-50 text-violet-600 border-violet-200' },
    { label: 'Правила', count: kb.rules.length,      sub: `${enabledRules} активных`,                         to: '/rules',     icon: ListChecks,  color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{kb.name}</h2>
        {kb.description && (
          <p className="mt-1 text-gray-500 text-sm">{kb.description}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">
          Последнее изменение: {new Date(kb.updatedAt).toLocaleString('ru-RU')}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4">
        {cards.map(({ label, count, sub, to, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className={`border rounded-xl p-5 hover:shadow-md transition group ${color}`}
          >
            <div className="flex items-center justify-between">
              <Icon size={20} />
              <span className="text-3xl font-bold">{count}</span>
            </div>
            <p className="mt-2 font-semibold">{label}</p>
            <p className="text-xs opacity-70 mt-0.5">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link
          to="/consultation"
          className="flex items-center gap-3 p-4 rounded-xl border border-green-200 bg-green-50 text-green-700 hover:shadow-md transition"
        >
          <MessageSquare size={20} />
          <div>
            <p className="font-semibold">Начать консультацию</p>
            <p className="text-xs opacity-75">Запустить экспертную систему</p>
          </div>
        </Link>
        <Link
          to="/import-export"
          className="flex items-center gap-3 p-4 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 hover:shadow-md transition"
        >
          <ArrowUpDown size={20} />
          <div>
            <p className="font-semibold">Импорт / Экспорт</p>
            <p className="text-xs opacity-75">Загрузить или сохранить JSON</p>
          </div>
        </Link>
      </div>

      {/* Recent rules preview */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Последние правила
        </h3>
        <div className="rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-2 font-medium">Название</th>
                <th className="text-left px-4 py-2 font-medium">Действие</th>
                <th className="text-right px-4 py-2 font-medium">Приоритет</th>
                <th className="text-center px-4 py-2 font-medium">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {kb.rules.slice(0, 8).map((rule) => (
                <tr key={rule.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-800 truncate max-w-[200px]">{rule.name}</td>
                  <td className="px-4 py-2 text-gray-600 font-mono text-xs">
                    {rule.action.factName} = <span className="text-indigo-600">{rule.action.value}</span>
                  </td>
                  <td className="px-4 py-2 text-right text-gray-500">{rule.priority}</td>
                  <td className="px-4 py-2 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${rule.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {rule.enabled ? 'вкл' : 'выкл'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {kb.rules.length > 8 && (
            <div className="px-4 py-2 text-xs text-gray-400 bg-gray-50 border-t">
              ... и ещё {kb.rules.length - 8} правил —{' '}
              <Link to="/rules" className="text-indigo-500 hover:underline">смотреть все</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
