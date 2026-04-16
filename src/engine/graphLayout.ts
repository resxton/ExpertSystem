import type { KnowledgeBase } from '../types';

// ─── Публичные типы ────────────────────────────────────

export type GraphNodeKind = 'fact-input' | 'fact-derived' | 'fact-goal' | 'rule';

export interface GraphNode {
  id: string;
  kind: GraphNodeKind;
  label: string;
  /** Только для rule-узлов */
  ruleId?: string;
  priority?: number;
  tags?: string[];
  /** Только для fact-узлов */
  factName?: string;
  col: number;
  row: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  /** condition: факт → правило | action: правило → факт */
  role: 'condition' | 'action';
  ruleId: string;
  ruleName: string;
  priority: number;
  tags: string[];
}

// ─── Построение двудольного МИВАР-графа ───────────────

/**
 * Строит двудольный граф:
 *   fact-узлы  ←→  rule-узлы
 *
 * Каждое правило становится отдельным узлом.
 * Рёбра: factNode → ruleNode (условие) и ruleNode → factNode (результат).
 *
 * filterTags: если задан — показывать только правила с этими тегами.
 */
export function buildGraph(
  kb: KnowledgeBase,
  filterTags: string[],
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const activeRules = filterTags.length
    ? kb.rules.filter(
        (r) => r.enabled && r.tags?.some((t) => filterTags.includes(t)),
      )
    : kb.rules.filter((r) => r.enabled);

  // Собираем имена фактов, задействованных в выбранных правилах
  const usedFactNames = new Set<string>();
  for (const rule of activeRules) {
    usedFactNames.add(rule.action.factName);
    for (const c of rule.conditions) usedFactNames.add(c.factName);
  }

  const factsToShow = kb.facts.filter(
    (f) => f.isGoal || f.isInput || usedFactNames.has(f.name),
  );

  // ── Вычисляем колонки (col) через BFS ──────────────

  // Стартовая колонка для входных фактов
  const factCol = new Map<string, number>();
  for (const f of factsToShow) {
    if (f.isInput) factCol.set(f.name, 0);
  }

  // Итерируем, пока меняются значения
  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of activeRules) {
      const maxCond = Math.max(
        0,
        ...rule.conditions.map((c) => factCol.get(c.factName) ?? 0),
      );
      // Rule-узел — между условиями и результатом
      const ruleCol = maxCond + 1;
      // Fact-результат — правее rule
      const resultCol = ruleCol + 1;

      const curResult = factCol.get(rule.action.factName) ?? -1;
      if (resultCol > curResult) {
        factCol.set(rule.action.factName, resultCol);
        changed = true;
      }
    }
  }

  // Целевые факты — в последнюю колонку
  const maxFactCol = Math.max(0, ...Array.from(factCol.values()));
  for (const f of factsToShow) {
    if (f.isGoal) factCol.set(f.name, maxFactCol + 1);
  }

  // Rule-колонки: (maxCond + 1), чётные; fact-колонки нечётные
  // Пересчитываем rule-col теперь, когда fact-col зафиксированы
  const ruleColMap = new Map<string, number>();
  for (const rule of activeRules) {
    const maxCond = Math.max(
      0,
      ...rule.conditions.map((c) => factCol.get(c.factName) ?? 0),
    );
    ruleColMap.set(rule.id, maxCond + 1);
  }

  // ── Расставляем строки (row) внутри каждой колонки ─

  // Для fact-узлов
  const factColGroups = new Map<number, string[]>();
  for (const f of factsToShow) {
    const col = factCol.get(f.name) ?? 0;
    if (!factColGroups.has(col)) factColGroups.set(col, []);
    factColGroups.get(col)!.push(f.name);
  }

  // Для rule-узлов
  const ruleColGroups = new Map<number, string[]>();
  for (const rule of activeRules) {
    const col = ruleColMap.get(rule.id) ?? 1;
    if (!ruleColGroups.has(col)) ruleColGroups.set(col, []);
    ruleColGroups.get(col)!.push(rule.id);
  }

  // ── Собираем финальные узлы ─────────────────────────

  const nodes: GraphNode[] = [];

  // Fact-узлы
  for (const f of factsToShow) {
    const col = factCol.get(f.name) ?? 0;
    const group = factColGroups.get(col) ?? [];
    const row = group.indexOf(f.name);
    nodes.push({
      id: `fact:${f.name}`,
      kind: f.isGoal ? 'fact-goal' : f.isInput ? 'fact-input' : 'fact-derived',
      label: f.displayName,
      factName: f.name,
      col: col * 2,       // ×2, чтобы rule-узлы вставлялись на нечётные позиции
      row,
    });
  }

  // Rule-узлы
  for (const rule of activeRules) {
    const col = ruleColMap.get(rule.id) ?? 1;
    const group = ruleColGroups.get(col) ?? [];
    const row = group.indexOf(rule.id);
    nodes.push({
      id: `rule:${rule.id}`,
      kind: 'rule',
      label: rule.name,
      ruleId: rule.id,
      priority: rule.priority,
      tags: rule.tags,
      col: col * 2 - 1,   // нечётные колонки — между факт-колонками
      row,
    });
  }

  // ── Рёбра ───────────────────────────────────────────

  const edges: GraphEdge[] = [];
  const seen = new Set<string>();

  for (const rule of activeRules) {
    const ruleNodeId = `rule:${rule.id}`;

    // Условия: factNode → ruleNode
    for (const cond of rule.conditions) {
      const id = `${cond.factName}→${rule.id}`;
      if (!seen.has(id)) {
        seen.add(id);
        edges.push({
          id,
          source: `fact:${cond.factName}`,
          target: ruleNodeId,
          role: 'condition',
          ruleId: rule.id,
          ruleName: rule.name,
          priority: rule.priority,
          tags: rule.tags ?? [],
        });
      }
    }

    // Результат: ruleNode → factNode
    const id = `${rule.id}→${rule.action.factName}`;
    if (!seen.has(id)) {
      seen.add(id);
      edges.push({
        id,
        source: ruleNodeId,
        target: `fact:${rule.action.factName}`,
        role: 'action',
        ruleId: rule.id,
        ruleName: rule.name,
        priority: rule.priority,
        tags: rule.tags ?? [],
      });
    }
  }

  return { nodes, edges };
}
