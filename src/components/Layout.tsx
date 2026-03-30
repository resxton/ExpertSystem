import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  ListChecks,
  MessageSquare,
  ArrowUpDown,
  GitBranch,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import clsx from 'clsx';
import { useState } from 'react';

const navItems = [
  { to: '/',            label: 'Обзор',         icon: LayoutDashboard },
  { to: '/facts',       label: 'Факты',         icon: BookOpen },
  { to: '/questions',   label: 'Вопросы',       icon: HelpCircle },
  { to: '/rules',       label: 'Правила',       icon: ListChecks },
  { to: '/consultation', label: 'Консультация', icon: MessageSquare },
  { to: '/import-export', label: 'Импорт/Экспорт', icon: ArrowUpDown },
  { to: '/visualization', label: 'Дерево решений', icon: GitBranch },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { knowledgeBases, activeKBId, setActiveKB, createKB } = useStore();
  const activeKB = knowledgeBases.find((kb) => kb.id === activeKBId);
  const [kbOpen, setKbOpen] = useState(false);
  const navigate = useNavigate();

  const handleCreateKB = () => {
    const name = prompt('Название новой базы знаний:');
    if (name?.trim()) {
      createKB({ name: name.trim() });
      navigate('/');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-gray-200">
          <h1 className="text-lg font-bold text-indigo-600 leading-tight">
            Экспертная<br />Система
          </h1>
        </div>

        {/* KB Switcher */}
        <div className="px-3 py-2 border-b border-gray-100">
          <button
            onClick={() => setKbOpen(!kbOpen)}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            <span className="truncate font-medium">{activeKB?.name ?? '—'}</span>
            <ChevronDown
              size={14}
              className={clsx('ml-1 flex-shrink-0 transition-transform', kbOpen && 'rotate-180')}
            />
          </button>
          {kbOpen && (
            <div className="mt-1 rounded-md border border-gray-200 bg-white shadow-sm overflow-hidden">
              {knowledgeBases.map((kb) => (
                <button
                  key={kb.id}
                  onClick={() => { setActiveKB(kb.id); setKbOpen(false); }}
                  className={clsx(
                    'w-full text-left px-3 py-2 text-sm hover:bg-gray-50 truncate',
                    kb.id === activeKBId ? 'text-indigo-600 font-medium bg-indigo-50' : 'text-gray-700',
                  )}
                >
                  {kb.name}
                </button>
              ))}
              <button
                onClick={() => { handleCreateKB(); setKbOpen(false); }}
                className="w-full flex items-center gap-1.5 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 border-t border-gray-100"
              >
                <Plus size={14} /> Новая база знаний
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            {activeKB ? `${activeKB.rules.length} правил` : ''}
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
