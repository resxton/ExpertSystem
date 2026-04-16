export type OperatorType = 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains';
export type ConditionLogic = 'AND' | 'OR';
export type FactType = 'string' | 'number' | 'boolean';
export type QuestionType = 'boolean' | 'choice' | 'number' | 'text';

export interface Condition {
  id: string;
  factName: string;
  operator: OperatorType;
  value: string;
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  conditions: Condition[];
  conditionLogic: ConditionLogic;
  action: {
    factName: string;
    value: string;
  };
  priority: number;
  enabled: boolean;
  tags?: string[];
}

export interface Fact {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  type: FactType;
  possibleValues?: string[];
  isGoal: boolean;
  isInput: boolean;
}

export interface Question {
  id: string;
  text: string;
  factName: string;
  type: QuestionType;
  choices?: Array<{ label: string; value: string }>;
  order: number;
}

export interface KnowledgeBase {
  id: string;
  name: string;
  description?: string;
  facts: Fact[];
  questions: Question[];
  rules: Rule[];
  createdAt: string;
  updatedAt: string;
  version: string;
}

export interface TraceEntry {
  ruleId: string;
  ruleName: string;
  derivedFactName: string;
  derivedValue: string;
  iteration: number;
}

/** Рекурсивное объяснение вывода одного факта (МИВАР-объяснимость) */
export interface ExplainNode {
  factName: string;
  value: string;
  /** 'user' — задан пользователем, 'rule' — выведен правилом */
  source: 'user' | 'rule';
  rule?: {
    ruleId: string;
    ruleName: string;
    /** Рекурсивно: из каких фактов сработало правило */
    fromFacts: ExplainNode[];
  };
}

export interface ConsultationResult {
  knownFacts: Record<string, string>;
  firedRuleIds: string[];
  trace: TraceEntry[];
  conclusions: Array<{ factName: string; value: string }>;
  iterations: number;
  /** Объяснения для каждого целевого факта */
  explanations: ExplainNode[];
}

// ─── МИВАР двудольный граф ────────────────────────────

export type MivarNodeKind = 'fact-input' | 'fact-derived' | 'fact-goal' | 'rule';

export interface MivarGraphNode {
  id: string;
  kind: MivarNodeKind;
  label: string;
  /** Оригинальный объект Rule или Fact */
  meta?: Rule | Fact;
}

export interface MivarGraphEdge {
  id: string;
  source: string;
  target: string;
  /** condition: факт→правило, action: правило→факт */
  role: 'condition' | 'action';
}

export const OPERATOR_LABELS: Record<OperatorType, string> = {
  eq: '=',
  neq: '≠',
  gt: '>',
  lt: '<',
  gte: '≥',
  lte: '≤',
  contains: 'содержит',
};
