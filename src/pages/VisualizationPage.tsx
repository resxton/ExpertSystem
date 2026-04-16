import { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type NodeProps,
  type Node,
  type Edge,
  MarkerType,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useStore } from '../store/useStore';
import { buildGraph, type GraphNodeKind } from '../engine/graphLayout';
import type { KnowledgeBase } from '../types';
import { Filter, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

// ─── Размеры ──────────────────────────────────────────
const COL_W = 200;
const ROW_H = 68;

// ─── Стили узлов ──────────────────────────────────────
const FACT_STYLE: Record<string, { border: string; bg: string; text: string; dot: string; label: string }> = {
  'fact-input':   { border: 'border-blue-300',   bg: 'bg-blue-50',   text: 'text-blue-800',   dot: 'bg-blue-400',   label: 'Входной' },
  'fact-derived': { border: 'border-violet-300', bg: 'bg-violet-50', text: 'text-violet-800', dot: 'bg-violet-400', label: 'Промежуточный' },
  'fact-goal':    { border: 'border-green-300',  bg: 'bg-green-50',  text: 'text-green-800',  dot: 'bg-green-500',  label: 'Целевой' },
};

// ─── Узел-факт ────────────────────────────────────────
type FactNodeData = { label: string; factName: string; kind: GraphNodeKind };

function FactNode({ data, selected }: NodeProps<Node<FactNodeData>>) {
  const s = FACT_STYLE[data.kind] ?? FACT_STYLE['fact-derived'];
  return (
    <div className={clsx(
      'rounded-xl border-2 px-3 py-2 shadow-sm text-left w-44 transition-shadow',
      s.border, s.bg,
      selected && 'shadow-lg ring-2 ring-indigo-400 ring-offset-1',
    )}>
      <Handle type="target" position={Position.Left}  className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
      <div className="flex items-center gap-1.5 mb-0.5">
        <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', s.dot)} />
        <span className={clsx('text-[9px] font-bold uppercase tracking-wide opacity-60', s.text)}>{s.label}</span>
      </div>
      <p className={clsx('text-[11px] font-semibold leading-tight', s.text)}>{data.label}</p>
      <p className="text-[9px] text-gray-400 font-mono mt-0.5 truncate">{data.factName}</p>
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
    </div>
  );
}

// ─── Узел-правило ─────────────────────────────────────
type RuleNodeData = { label: string; priority: number; tags: string[] };

function RuleNode({ data, selected }: NodeProps<Node<RuleNodeData>>) {
  const tierColor =
    data.tags?.includes('tier3') ? 'border-green-300 bg-green-50 text-green-800' :
    data.tags?.includes('tier2') ? 'border-violet-300 bg-violet-50 text-violet-800' :
                                   'border-amber-300 bg-amber-50 text-amber-800';

  return (
    <div className={clsx(
      'rounded-lg border-2 px-2 py-1.5 shadow-sm text-center w-40',
      tierColor,
      selected && 'shadow-lg ring-2 ring-indigo-400 ring-offset-1',
    )}>
      <Handle type="target" position={Position.Left}  className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
      <p className="text-[9px] font-bold uppercase tracking-wide opacity-50 mb-0.5">Правило</p>
      <p className="text-[10px] font-semibold leading-tight line-clamp-2">{data.label}</p>
      <p className="text-[9px] opacity-50 mt-0.5">p={data.priority}</p>
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
    </div>
  );
}

const nodeTypes = { fact: FactNode, rule: RuleNode };

// ─── Вычисление узлов / рёбер для React Flow ──────────
function buildFlowElements(
  kb: KnowledgeBase | undefined,
  filterTags: string[],
  selectedEdgeId: string | null,
) {
  if (!kb) return { rfNodes: [] as Node[], rfEdges: [] as Edge[] };

  const { nodes, edges } = buildGraph(kb, filterTags);

  // Группируем по col для вертикального центрирования
  const colCounts = new Map<number, number>();
  for (const n of nodes) colCounts.set(n.col, (colCounts.get(n.col) ?? 0) + 1);

  const rfNodes: Node[] = nodes.map((n) => {
    const total = colCounts.get(n.col) ?? 1;
    const y = (n.row - (total - 1) / 2) * ROW_H;
    const x = n.col * COL_W;

    if (n.kind === 'rule') {
      return {
        id: n.id,
        type: 'rule',
        position: { x, y },
        data: {
          label: n.label,
          priority: n.priority ?? 0,
          tags: n.tags ?? [],
        } satisfies RuleNodeData,
      };
    }
    return {
      id: n.id,
      type: 'fact',
      position: { x, y },
      data: {
        label: n.label,
        factName: n.factName ?? n.id,
        kind: n.kind,
      } satisfies FactNodeData,
    };
  });

  const rfEdges: Edge[] = edges.map((e) => {
    const isCondition = e.role === 'condition';
    const color =
      e.tags.includes('tier3') ? '#10b981' :
      e.tags.includes('tier2') ? '#8b5cf6' : '#60a5fa';

    return {
      id: e.id,
      source: e.source,
      target: e.target,
      style: {
        stroke: color,
        strokeWidth: e.id === selectedEdgeId ? 2.5 : 1.2,
        strokeDasharray: isCondition ? '4 3' : undefined,
        opacity: selectedEdgeId && e.id !== selectedEdgeId ? 0.2 : 0.8,
      },
      markerEnd: { type: MarkerType.ArrowClosed, width: 9, height: 9, color },
      animated: e.id === selectedEdgeId,
      data: { ruleName: e.ruleName, priority: e.priority, tags: e.tags, role: e.role },
    };
  });

  return { rfNodes, rfEdges };
}

// ─── Основной компонент ───────────────────────────────
function GraphInner() {
  const { getActiveKB } = useStore();
  const kb = getActiveKB();
  const { fitView } = useReactFlow();

  const allTags = useMemo(
    () => Array.from(new Set(kb?.rules.flatMap((r) => r.tags ?? []) ?? [])).sort(),
    [kb],
  );

  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const { rfNodes, rfEdges } = useMemo(
    () => buildFlowElements(kb, activeTags, selectedEdgeId),
    [kb, activeTags, selectedEdgeId],
  );

  const [, , onNodesChange] = useNodesState(rfNodes);
  const [, , onEdgesChange] = useEdgesState(rfEdges);

  const handleFit = useCallback(() => {
    setTimeout(() => fitView({ padding: 0.12, duration: 400 }), 50);
  }, [fitView]);

  const toggleTag = (tag: string) =>
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  const selectedEdge = rfEdges.find((e) => e.id === selectedEdgeId);

  if (!kb) return <p className="p-4 text-gray-500">База знаний не выбрана.</p>;

  const ruleCount = kb.rules.filter((r) => r.enabled).length;
  const factCount = kb.facts.length;

  return (
    <div className="space-y-4">
      {/* Заголовок */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Граф знаний (МИВАР)</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Двудольный граф: {factCount} фактов · {ruleCount} правил
          </p>
        </div>
        <button
          onClick={handleFit}
          className="flex items-center gap-1.5 text-sm text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw size={13} /> По размеру
        </button>
      </div>

      {/* Фильтр по тегам */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={13} className="text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-400">Слои:</span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={clsx(
                'text-xs px-2.5 py-1 rounded-full border font-medium transition',
                activeTags.includes(tag)
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-gray-200 text-gray-600 hover:border-indigo-300',
              )}
            >
              {tag}
            </button>
          ))}
          {activeTags.length > 0 && (
            <button onClick={() => setActiveTags([])} className="text-xs text-gray-400 hover:text-gray-600">
              сбросить
            </button>
          )}
        </div>
      )}

      {/* Легенда */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-gray-500">
        {[
          { cls: 'border-blue-300 bg-blue-50',   label: 'Входной факт' },
          { cls: 'border-violet-300 bg-violet-50', label: 'Промежуточный' },
          { cls: 'border-green-300 bg-green-50',  label: 'Целевой факт' },
          { cls: 'border-amber-300 bg-amber-50',  label: 'Правило (tier1/2)' },
          { cls: 'border-green-300 bg-green-50',  label: 'Правило (tier3)' },
        ].map(({ cls, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={clsx('w-3 h-3 rounded border', cls)} />
            {label}
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-2">
          <span className="w-5 border-t-2 border-dashed border-blue-400" />
          условие
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 border-t-2 border-green-500" />
          результат
        </div>
      </div>

      {/* Граф */}
      <div className="rounded-xl border border-gray-200 overflow-hidden" style={{ height: 560 }}>
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onEdgeClick={(_, edge) =>
            setSelectedEdgeId((prev) => (prev === edge.id ? null : edge.id))
          }
          fitView
          fitViewOptions={{ padding: 0.12 }}
          minZoom={0.05}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#e5e7eb" gap={20} />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(n) => {
              const k = (n.data as FactNodeData).kind as string;
              if (k === 'fact-input')   return '#93c5fd';
              if (k === 'fact-goal')    return '#86efac';
              if (k === 'fact-derived') return '#c4b5fd';
              // rule nodes
              const tags = (n.data as RuleNodeData).tags ?? [];
              return tags.includes('tier3') ? '#6ee7b7' : tags.includes('tier2') ? '#ddd6fe' : '#fde68a';
            }}
            nodeStrokeWidth={0}
            className="!border !border-gray-200 !rounded-xl"
          />
        </ReactFlow>
      </div>

      {/* Инфо о выбранном ребре */}
      {selectedEdge && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm">
          <p className="font-semibold text-indigo-800">
            {(selectedEdge.data as { ruleName: string }).ruleName}
          </p>
          <div className="mt-1 flex flex-wrap gap-4 text-xs text-indigo-600">
            <span>Роль: {(selectedEdge.data as { role: string }).role === 'condition' ? 'условие' : 'результат'}</span>
            <span>Приоритет: {(selectedEdge.data as { priority: number }).priority}</span>
            <span>Теги: {((selectedEdge.data as { tags: string[] }).tags).join(', ') || '—'}</span>
            <span className="font-mono">{selectedEdge.source} → {selectedEdge.target}</span>
          </div>
        </div>
      )}

      {rfNodes.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-4">
          Нет данных для отображения.
        </p>
      )}
    </div>
  );
}

export function VisualizationPage() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}
