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

export interface ConsultationResult {
  knownFacts: Record<string, string>;
  firedRuleIds: string[];
  trace: TraceEntry[];
  conclusions: Array<{ factName: string; value: string }>;
  iterations: number;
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
