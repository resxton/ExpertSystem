import type {
  Rule,
  Condition,
  TraceEntry,
  ConsultationResult,
  Question,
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

    return {
      knownFacts: Object.fromEntries(facts),
      firedRuleIds,
      trace,
      conclusions,
      iterations: iteration,
    };
  }

  /** Returns next unanswered question sorted by relevance */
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

  private evaluateConditions(rule: Rule, facts: Map<string, string>): boolean {
    if (rule.conditions.length === 0) return false;
    const results = rule.conditions.map((c) => this.evaluateCondition(c, facts));
    return rule.conditionLogic === 'AND'
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  private evaluateCondition(cond: Condition, facts: Map<string, string>): boolean {
    const factValue = facts.get(cond.factName);

    // Unknown fact: only 'neq' can be satisfied (open-world assumption)
    if (factValue === undefined) {
      return cond.operator === 'neq';
    }

    const cv = cond.value;
    switch (cond.operator) {
      case 'eq':
        return factValue === cv;
      case 'neq':
        return factValue !== cv;
      case 'gt':
        return parseFloat(factValue) > parseFloat(cv);
      case 'lt':
        return parseFloat(factValue) < parseFloat(cv);
      case 'gte':
        return parseFloat(factValue) >= parseFloat(cv);
      case 'lte':
        return parseFloat(factValue) <= parseFloat(cv);
      case 'contains':
        return factValue.toLowerCase().includes(cv.toLowerCase());
      default:
        return false;
    }
  }
}
