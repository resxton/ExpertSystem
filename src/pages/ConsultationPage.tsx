import { useState, useCallback } from 'react';
import { ChevronRight, RotateCcw, CheckCircle, Info, ChevronDown, GitBranch } from 'lucide-react';
import { useStore } from '../store/useStore';
import { InferenceEngine } from '../engine/InferenceEngine';
import type { ConsultationResult, ExplainNode } from '../types';
import clsx from 'clsx';

// ─── Компонент объяснения вывода (МИВАР) ──────────────

function ExplainTree({ node, depth = 0 }: { node: ExplainNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.source === 'rule' && (node.rule?.fromFacts.length ?? 0) > 0;

  return (
    <div className={clsx('text-xs', depth > 0 && 'ml-4 border-l border-gray-200 pl-3')}>
      <div className="flex items-start gap-1.5 py-0.5">
        {hasChildren && (
          <button
            onClick={() => setOpen(!open)}
            className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-gray-600"
          >
            <ChevronDown size={11} className={clsx('transition-transform', open && 'rotate-180')} />
          </button>
        )}
        {!hasChildren && <span className="w-3 flex-shrink-0" />}

        <div className="flex items-center gap-1.5 flex-wrap">
          {node.source === 'user' ? (
            <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 rounded px-1.5 py-0.5 font-medium">
              👤 {node.factName} = {node.value}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-violet-100 text-violet-700 rounded px-1.5 py-0.5 font-medium">
              ⚙️ {node.factName} = {node.value}
            </span>
          )}
          {node.rule && (
            <span className="text-gray-400 italic">← {node.rule.ruleName}</span>
          )}
        </div>
      </div>

      {hasChildren && open && node.rule?.fromFacts.map((child, i) => (
        <ExplainTree key={`${child.factName}-${i}`} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

type Phase = 'intro' | 'questioning' | 'done';

export function ConsultationPage() {
  const { getActiveKB } = useStore();
  const kb = getActiveKB();

  const [phase, setPhase] = useState<Phase>('intro');
  const [facts, setFacts] = useState<Record<string, string>>({});
  const [answeredFactNames, setAnsweredFactNames] = useState<string[]>([]);
  const [result, setResult] = useState<ConsultationResult | null>(null);
  const [showTrace, setShowTrace] = useState(false);

  const goalFactNames = kb?.facts.filter((f) => f.isGoal).map((f) => f.name) ?? [];

  const engine = kb
    ? new InferenceEngine(kb.rules, goalFactNames)
    : null;

  const currentQuestion = engine && kb && phase === 'questioning'
    ? engine.getNextQuestion(kb.questions, facts, answeredFactNames)
    : null;

  const totalQuestions = kb?.questions.length ?? 0;
  const answeredCount = answeredFactNames.length;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  const handleAnswer = useCallback(
    (value: string) => {
      if (!engine || !currentQuestion || !kb) return;

      const newFacts = { ...facts, [currentQuestion.factName]: value };
      const newAnswered = [...answeredFactNames, currentQuestion.factName];

      // Run inference after each answer
      const inferResult = engine.run(newFacts);
      const mergedFacts = { ...newFacts, ...inferResult.knownFacts };

      setFacts(mergedFacts);
      setAnsweredFactNames(newAnswered);

      // Check if next question exists
      const nextQ = engine.getNextQuestion(kb.questions, mergedFacts, newAnswered);

      if (!nextQ) {
        // All questions answered or conclusion reached — finalize
        const finalResult = engine.run(mergedFacts);
        setResult(finalResult);
        setPhase('done');
      }
    },
    [engine, currentQuestion, kb, facts, answeredFactNames],
  );

  const handleReset = () => {
    setPhase('intro');
    setFacts({});
    setAnsweredFactNames([]);
    setResult(null);
    setShowTrace(false);
  };

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;
  if (kb.questions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg font-medium">Вопросы не заданы</p>
        <p className="text-sm mt-1">Добавьте вопросы, чтобы запустить консультацию.</p>
      </div>
    );
  }

  // ─── INTRO ───────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="max-w-xl mx-auto pt-10">
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mx-auto">
            <CheckCircle size={28} className="text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{kb.name}</h2>
          {kb.description && <p className="text-gray-500 text-sm">{kb.description}</p>}
          <div className="flex justify-center gap-6 text-sm text-gray-500 py-2">
            <span><strong>{kb.questions.length}</strong> вопросов</span>
            <span><strong>{kb.rules.filter((r) => r.enabled).length}</strong> правил</span>
            <span><strong>{goalFactNames.length}</strong> заключений</span>
          </div>
          <p className="text-sm text-gray-400">
            Система задаст вам ряд вопросов и на основе правил выведет заключение.
          </p>
          <button
            onClick={() => setPhase('questioning')}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            Начать консультацию <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // ─── DONE ────────────────────────────────────────────
  if (phase === 'done' && result) {
    const goalFacts = kb.facts.filter((f) => f.isGoal);
    return (
      <div className="max-w-2xl mx-auto pt-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Результат консультации</h2>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
          >
            <RotateCcw size={14} /> Начать заново
          </button>
        </div>

        {/* Conclusions */}
        {result.conclusions.length > 0 ? (
          <div className="space-y-3">
            {result.conclusions.map((c) => {
              const factDef = goalFacts.find((f) => f.name === c.factName);
              return (
                <div key={c.factName} className="rounded-2xl border-2 border-green-300 bg-green-50 p-6">
                  <p className="text-sm font-medium text-green-600 uppercase tracking-wide mb-1">
                    {factDef?.displayName ?? c.factName}
                  </p>
                  <p className="text-3xl font-bold text-green-800">{c.value}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6 text-yellow-800">
            <p className="font-semibold">Заключение не определено</p>
            <p className="text-sm mt-1 opacity-80">
              Ни одно правило не привело к целевому факту. Проверьте правила или ответы.
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="border border-gray-200 rounded-xl p-3 bg-white text-center">
            <p className="text-2xl font-bold text-gray-800">{answeredCount}</p>
            <p className="text-gray-500 text-xs mt-0.5">ответов дано</p>
          </div>
          <div className="border border-gray-200 rounded-xl p-3 bg-white text-center">
            <p className="text-2xl font-bold text-gray-800">{result.firedRuleIds.length}</p>
            <p className="text-gray-500 text-xs mt-0.5">правил сработало</p>
          </div>
          <div className="border border-gray-200 rounded-xl p-3 bg-white text-center">
            <p className="text-2xl font-bold text-gray-800">{result.iterations}</p>
            <p className="text-gray-500 text-xs mt-0.5">итераций вывода</p>
          </div>
        </div>

        {/* Known facts */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Установленные факты</h3>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 text-gray-400">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Факт</th>
                  <th className="text-left px-3 py-2 font-medium">Значение</th>
                  <th className="text-left px-3 py-2 font-medium">Источник</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(result.knownFacts).map(([name, value]) => {
                  const factDef = kb.facts.find((f) => f.name === name);
                  const isInput = kb.questions.some((q) => q.factName === name);
                  const isGoal = factDef?.isGoal;
                  return (
                    <tr key={name} className={clsx(isGoal && 'bg-green-50/50')}>
                      <td className="px-3 py-1.5 font-mono text-gray-600">{name}</td>
                      <td className="px-3 py-1.5 font-semibold text-gray-800">{value}</td>
                      <td className="px-3 py-1.5 text-gray-400">
                        {isGoal ? (
                          <span className="text-green-600 font-medium">заключение</span>
                        ) : isInput ? (
                          'пользователь'
                        ) : (
                          'вывод правил'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Объяснения (МИВАР) */}
        {result.explanations.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
              <GitBranch size={14} className="text-violet-500" />
              Цепочки вывода
            </h3>
            <div className="space-y-2">
              {result.explanations.map((exp) => {
                const factDef = kb.facts.find((f) => f.name === exp.factName);
                return (
                  <div key={exp.factName} className="border border-violet-200 bg-violet-50/40 rounded-xl p-4">
                    <p className="text-xs font-semibold text-violet-700 mb-2">
                      Почему <span className="font-mono">{factDef?.displayName ?? exp.factName}</span> = «{exp.value}»?
                    </p>
                    <ExplainTree node={exp} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Trace */}
        <div>
          <button
            onClick={() => setShowTrace(!showTrace)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            <Info size={14} />
            Трасса вывода ({result.trace.length} событий)
            <ChevronDown size={14} className={clsx('transition-transform', showTrace && 'rotate-180')} />
          </button>
          {showTrace && (
            <div className="mt-2 border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 text-gray-400">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Ит.</th>
                    <th className="text-left px-3 py-2 font-medium">Правило</th>
                    <th className="text-left px-3 py-2 font-medium">Выведен факт</th>
                    <th className="text-left px-3 py-2 font-medium">Значение</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {result.trace.map((entry, i) => (
                    <tr key={i}>
                      <td className="px-3 py-1.5 text-gray-400">{entry.iteration}</td>
                      <td className="px-3 py-1.5 text-gray-700">{entry.ruleName}</td>
                      <td className="px-3 py-1.5 font-mono text-gray-600">{entry.derivedFactName}</td>
                      <td className="px-3 py-1.5 text-indigo-600 font-semibold">{entry.derivedValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── QUESTIONING ─────────────────────────────────────
  if (!currentQuestion) {
    // All questions answered but phase not changed yet — edge case
    const finalResult = engine!.run(facts);
    setResult(finalResult);
    setPhase('done');
    return null;
  }

  const questionDef = kb.facts.find((f) => f.name === currentQuestion.factName);

  return (
    <div className="max-w-xl mx-auto pt-8 space-y-6">
      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Вопрос {answeredCount + 1} из ~{totalQuestions}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-8 space-y-6">
        <div>
          {questionDef && (
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
              {questionDef.displayName}
            </p>
          )}
          <p className="text-lg font-semibold text-gray-900 leading-snug">
            {currentQuestion.text}
          </p>
        </div>

        {/* Answer options */}
        {currentQuestion.type === 'boolean' || currentQuestion.type === 'choice' ? (
          <div className="grid gap-2">
            {(currentQuestion.choices ?? []).map((choice) => (
              <button
                key={choice.value}
                onClick={() => handleAnswer(choice.value)}
                className="w-full text-left px-5 py-3 rounded-xl border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 text-gray-700 hover:text-indigo-700 font-medium transition"
              >
                {choice.label}
              </button>
            ))}
          </div>
        ) : currentQuestion.type === 'number' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = (e.currentTarget.elements.namedItem('val') as HTMLInputElement).value;
              if (val) handleAnswer(val);
            }}
            className="flex gap-2"
          >
            <input
              name="val"
              type="number"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Введите число"
            />
            <button type="submit" className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-medium hover:bg-indigo-700">
              Далее
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = (e.currentTarget.elements.namedItem('val') as HTMLInputElement).value;
              if (val.trim()) handleAnswer(val.trim());
            }}
            className="flex gap-2"
          >
            <input
              name="val"
              type="text"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Введите ответ"
            />
            <button type="submit" className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-medium hover:bg-indigo-700">
              Далее
            </button>
          </form>
        )}
      </div>

      {/* Side panel: current facts */}
      {Object.keys(facts).length > 0 && (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Текущие факты</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(facts).map(([k, v]) => (
              <span key={k} className="text-xs bg-white border border-gray-200 rounded-lg px-2 py-1 text-gray-600">
                <span className="font-mono text-gray-400">{k}</span> = <span className="font-semibold text-indigo-600">{v}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Skip / Reset */}
      <div className="flex justify-between text-xs text-gray-400">
        <button onClick={handleReset} className="hover:text-gray-600 flex items-center gap-1">
          <RotateCcw size={12} /> Начать заново
        </button>
        <button
          onClick={() => handleAnswer('')}
          className="hover:text-gray-600"
        >
          Пропустить вопрос →
        </button>
      </div>
    </div>
  );
}
