import type { KnowledgeBase } from '../types';

export interface GraphNode {
  id: string;
  label: string;
  factName: string;
  kind: 'input' | 'derived' | 'goal';
  col: number;
  row: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  ruleId: string;
  ruleName: string;
  priority: number;
  tags: string[];
}

/** Build tiered layout from KB facts + rules. */
export function buildGraph(
  kb: KnowledgeBase,
  filterTags: string[],
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const activeRules = filterTags.length
    ? kb.rules.filter(
        (r) => r.enabled && r.tags?.some((t) => filterTags.includes(t)),
      )
    : kb.rules.filter((r) => r.enabled);

  // Collect which fact names actually appear in the selected rules
  const usedFactNames = new Set<string>();
  for (const rule of activeRules) {
    usedFactNames.add(rule.action.factName);
    for (const c of rule.conditions) usedFactNames.add(c.factName);
  }

  // Always include goal facts and input facts that appear in rules
  const factsToShow = kb.facts.filter(
    (f) => f.isGoal || f.isInput || usedFactNames.has(f.name),
  );

  // Build adjacency: factName → set of factNames it feeds into
  const feedsInto = new Map<string, Set<string>>();
  for (const rule of activeRules) {
    for (const c of rule.conditions) {
      if (!feedsInto.has(c.factName)) feedsInto.set(c.factName, new Set());
      feedsInto.get(c.factName)!.add(rule.action.factName);
    }
  }

  // Compute column (depth) via BFS from inputs
  const colMap = new Map<string, number>();

  // Seed inputs at col 0
  for (const f of factsToShow) {
    if (f.isInput) colMap.set(f.name, 0);
  }

  // BFS to assign columns
  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of activeRules) {
      const maxCondCol = Math.max(
        0,
        ...rule.conditions.map((c) => colMap.get(c.factName) ?? 0),
      );
      const targetCol = maxCondCol + 1;
      const current = colMap.get(rule.action.factName) ?? -1;
      if (targetCol > current) {
        colMap.set(rule.action.factName, targetCol);
        changed = true;
      }
    }
  }

  // Goal facts go to the rightmost column
  const maxCol = Math.max(0, ...Array.from(colMap.values()));
  for (const f of factsToShow) {
    if (f.isGoal) colMap.set(f.name, maxCol + 1);
  }

  // Group by column and assign rows
  const colGroups = new Map<number, string[]>();
  for (const f of factsToShow) {
    const col = colMap.get(f.name) ?? 0;
    if (!colGroups.has(col)) colGroups.set(col, []);
    colGroups.get(col)!.push(f.name);
  }

  const nodes: GraphNode[] = [];
  for (const f of factsToShow) {
    const col = colMap.get(f.name) ?? 0;
    const group = colGroups.get(col) ?? [];
    const row = group.indexOf(f.name);
    nodes.push({
      id: f.name,
      label: f.displayName,
      factName: f.name,
      kind: f.isGoal ? 'goal' : f.isInput ? 'input' : 'derived',
      col,
      row,
    });
  }

  // Edges
  const edgeSeen = new Set<string>();
  const edges: GraphEdge[] = [];

  for (const rule of activeRules) {
    for (const c of rule.conditions) {
      const edgeId = `${c.factName}→${rule.action.factName}__${rule.id}`;
      if (edgeSeen.has(edgeId)) continue;
      edgeSeen.add(edgeId);
      edges.push({
        id: edgeId,
        source: c.factName,
        target: rule.action.factName,
        ruleId: rule.id,
        ruleName: rule.name,
        priority: rule.priority,
        tags: rule.tags ?? [],
      });
    }
  }

  return { nodes, edges };
}
