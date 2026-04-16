import type {
  Rule,
  Condition,
  TraceEntry,
  ConsultationResult,
  Question,
  Fact,
  ExplainNode,
} from '../types';

export class InferenceEngine {
  private readonly activeRules: Rule[];

  constructor(
    private rules: Rule[],
    private goalFactNames: string[],
  ) {
    this.activeRules = [...rules]
      .filter((r) => r.enabled)
      .sort((a, b) => b.priority - a.priority);
  }

  // ─────────────────────────────────────────────────────
  // Прямой вывод (forward chaining)
  // ─────────────────────────────────────────────────────

  run(initialFacts: Record<string, string>): ConsultationResult {
    const facts = new Map<string, string>(Object.entries(initialFacts));
    const firedRuleIds: string[] = [];
    const trace: TraceEntry[] = [];

    let changed = true;
    let iteration = 0;
    const maxIterations = 500;

    while (changed && iteration < maxIterations) {
      changed = false;
      iteration++;

      for (const rule of this.activeRules) {
        if (firedRuleIds.includes(rule.id)) continue;
        if (this.evaluateConditions(rule, facts)) {
          facts.set(rule.action.factName, rule.action.value);
          firedRuleIds.push(rule.id);
          changed = true;
          trace.push({
            ruleId: rule.id,
            ruleName: rule.name,
            derivedFactName: rule.action.factName,
            derivedValue: rule.action.value,
            iteration,
          });
        }
      }
    }

    const conclusions = this.goalFactNames
      .filter((gf) => facts.has(gf))
      .map((gf) => ({ factName: gf, value: facts.get(gf)! }));

    // Строим объяснения для каждого целевого факта
    const explanations = conclusions.map(({ factName }) =>
      this.explain(factName, trace, initialFacts),
    );

    return {
      knownFacts: Object.fromEntries(facts),
      firedRuleIds,
      trace,
      conclusions,
      iterations: iteration,
      explanations,
    };
  }

  // ─────────────────────────────────────────────────────
  // МИВАР: объяснение вывода факта
  // ─────────────────────────────────────────────────────

  /**
   * Рекурсивно строит дерево объяснения для factName.
   * userFacts — то, что задал пользователь (не выведено правилами).
   * Защита от циклов: visitedFacts предотвращает бесконечную рекурсию.
   */
  explain(
    factName: string,
    trace: TraceEntry[],
    userFacts: Record<string, string>,
    visitedFacts: Set<string> = new Set(),
  ): ExplainNode {
    // Защита от цикла
    if (visitedFacts.has(factName)) {
      return { factName, value: userFacts[factName] ?? '?', source: 'user' };
    }
    visitedFacts.add(factName);

    // Факт задан пользователем
    if (factName in userFacts) {
      return { factName, value: userFacts[factName], source: 'user' };
    }

    // Найти последнее правило, породившее этот факт
    const entry = [...trace].reverse().find((e) => e.derivedFactName === factName);
    if (!entry) {
      return { factName, value: '?', source: 'user' };
    }

    const rule = this.rules.find((r) => r.id === entry.ruleId);
    if (!rule) {
      return { factName, value: entry.derivedValue, source: 'rule' };
    }

    const fromFacts = rule.conditions.map((c) =>
      this.explain(c.factName, trace, userFacts, new Set(visitedFacts)),
    );

    return {
      factName,
      value: entry.derivedValue,
      source: 'rule',
      rule: {
        ruleId: rule.id,
        ruleName: rule.name,
        fromFacts,
      },
    };
  }

  // ─────────────────────────────────────────────────────
  // МИВАР: обратный анализ — какие входные факты нужны для цели
  // ─────────────────────────────────────────────────────

  /**
   * Обходит граф правил в обратном направлении от goalFactName.
   * Возвращает имена входных фактов, от которых транзитивно зависит цель.
   * allFacts нужен, чтобы понять, какие факты являются входными.
   */
  requiredInputFacts(goalFactName: string, allFacts: Fact[]): string[] {
    const inputFactNames = new Set(
      allFacts.filter((f) => f.isInput).map((f) => f.name),
    );
    const needed = new Set<string>();
    const visited = new Set<string>();

    const traverse = (factName: string) => {
      if (visited.has(factName)) return;
      visited.add(factName);

      if (inputFactNames.has(factName)) {
        needed.add(factName);
        return;
      }

      // Правила, которые ПОРОЖДАЮТ этот факт
      const producers = this.activeRules.filter(
        (r) => r.action.factName === factName,
      );
      for (const rule of producers) {
        for (const cond of rule.conditions) {
          traverse(cond.factName);
        }
      }
    };

    traverse(goalFactName);
    return Array.from(needed);
  }

  // ─────────────────────────────────────────────────────
  // Умный выбор следующего вопроса
  // ─────────────────────────────────────────────────────

  /** Возвращает следующий вопрос, отсортированный по релевантности */
  getNextQuestion(
    questions: Question[],
    currentFacts: Record<string, string>,
    answeredFactNames: string[],
  ): Question | null {
    const factRuleCount = new Map<string, number>();

    for (const rule of this.activeRules) {
      for (const cond of rule.conditions) {
        if (
          !currentFacts[cond.factName] &&
          !answeredFactNames.includes(cond.factName)
        ) {
          factRuleCount.set(
            cond.factName,
            (factRuleCount.get(cond.factName) ?? 0) + 1,
          );
        }
      }
    }

    const unanswered = questions
      .filter(
        (q) =>
          !answeredFactNames.includes(q.factName) &&
          currentFacts[q.factName] === undefined,
      )
      .sort((a, b) => {
        const scoreA = factRuleCount.get(a.factName) ?? 0;
        const scoreB = factRuleCount.get(b.factName) ?? 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return a.order - b.order;
      });

    return unanswered[0] ?? null;
  }

  // ─────────────────────────────────────────────────────
  // Внутренние методы оценки условий
  // ─────────────────────────────────────────────────────

  private evaluateConditions(rule: Rule, facts: Map<string, string>): boolean {
    if (rule.conditions.length === 0) return false;
    const results = rule.conditions.map((c) => this.evaluateCondition(c, facts));
    return rule.conditionLogic === 'AND'
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  private evaluateCondition(cond: Condition, facts: Map<string, string>): boolean {
    const factValue = facts.get(cond.factName);

    // Неизвестный факт: только 'neq' выполнимо (открытый мир)
    if (factValue === undefined) {
      return cond.operator === 'neq';
    }

    const cv = cond.value;
    switch (cond.operator) {
      case 'eq':       return factValue === cv;
      case 'neq':      return factValue !== cv;
      case 'gt':       return parseFloat(factValue) > parseFloat(cv);
      case 'lt':       return parseFloat(factValue) < parseFloat(cv);
      case 'gte':      return parseFloat(factValue) >= parseFloat(cv);
      case 'lte':      return parseFloat(factValue) <= parseFloat(cv);
      case 'contains': return factValue.toLowerCase().includes(cv.toLowerCase());
      default:         return false;
    }
  }
}
