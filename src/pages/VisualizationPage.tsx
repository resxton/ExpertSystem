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
import { buildGraph } from '../engine/graphLayout';
import { Filter, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

// ─── Layout constants ─────────────────────────────────
const COL_W = 240;   // horizontal spacing between columns
const ROW_H = 72;    // vertical spacing between nodes in a column

// ─── Custom node ──────────────────────────────────────
type NodeData = {
  label: string;
  factName: string;
  kind: 'input' | 'derived' | 'goal';
};

const KIND_STYLE: Record<NodeData['kind'], { border: string; bg: string; text: string; dot: string }> = {
  input:   { border: 'border-blue-300',   bg: 'bg-blue-50',   text: 'text-blue-800',   dot: 'bg-blue-400' },
  derived: { border: 'border-violet-300', bg: 'bg-violet-50', text: 'text-violet-800', dot: 'bg-violet-400' },
  goal:    { border: 'border-green-300',  bg: 'bg-green-50',  text: 'text-green-800',  dot: 'bg-green-500' },
};

function FactNode({ data, selected }: NodeProps<Node<NodeData>>) {
  const s = KIND_STYLE[data.kind];
  return (
    <div
      className={clsx(
        'rounded-xl border-2 px-3 py-2 shadow-sm text-left w-52 transition-shadow',
        s.border, s.bg,
        selected && 'shadow-lg ring-2 ring-indigo-400 ring-offset-1',
      )}
    >
      <Handle type="target" position={Position.Left}  className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
      <div className="flex items-center gap-1.5 mb-0.5">
        <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', s.dot)} />
        <span className={clsx('text-[10px] font-bold uppercase tracking-wide opacity-60', s.text)}>
          {data.kind === 'input' ? 'Входной' : data.kind === 'goal' ? 'Целевой' : 'Промежуточный'}
        </span>
      </div>
      <p className={clsx('text-xs font-semibold leading-tight', s.text)}>{data.label}</p>
      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">{data.factName}</p>
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !border !border-gray-300 !bg-white" />
    </div>
  );
}

const nodeTypes = { fact: FactNode };

// ─── Inner graph (needs ReactFlowProvider) ────────────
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

  const { rfNodes, rfEdges } = useMemo(() => {
    if (!kb) return { rfNodes: [], rfEdges: [] };

    const { nodes, edges } = buildGraph(kb, activeTags);

    // Count rows per column for vertical centering
    const colCounts = new Map<number, number>();
    for (const n of nodes) colCounts.set(n.col, (colCounts.get(n.col) ?? 0) + 1);

    const rfNodes: Node[] = nodes.map((n) => {
      const totalInCol = colCounts.get(n.col) ?? 1;
      const y = (n.row - (totalInCol - 1) / 2) * ROW_H;
      return {
        id: n.id,
        type: 'fact',
        position: { x: n.col * COL_W, y },
        data: { label: n.label, factName: n.factName, kind: n.kind } satisfies NodeData,
      };
    });

    const rfEdges: Edge[] = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.priority >= 80 ? e.ruleName : undefined,
      labelStyle: { fontSize: 9, fill: '#6b7280' },
      labelBgStyle: { fill: '#f9fafb', fillOpacity: 0.85 },
      style: {
        stroke: e.tags.includes('tier3') ? '#10b981'
               : e.tags.includes('tier2') ? '#8b5cf6'
               : '#60a5fa',
        strokeWidth: e.id === selectedEdgeId ? 3 : 1.5,
        opacity: selectedEdgeId && e.id !== selectedEdgeId ? 0.25 : 0.85,
      },
      markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10 },
      data: { ruleName: e.ruleName, priority: e.priority, tags: e.tags },
      animated: e.id === selectedEdgeId,
    }));

    return { rfNodes, rfEdges };
  }, [kb, activeTags, selectedEdgeId]);

  const [nodes, , onNodesChange] = useNodesState(rfNodes);
  const [edges, , onEdgesChange] = useEdgesState(rfEdges);

  // Sync when rfNodes/rfEdges change
  const stableNodes = rfNodes;
  const stableEdges = rfEdges;

  const handleFit = useCallback(() => {
    setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
  }, [fitView]);

  const toggleTag = (tag: string) =>
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );

  const selectedEdge = stableEdges.find((e) => e.id === selectedEdgeId);

  if (!kb) return <p className="p-4 text-gray-500">База знаний не выбрана.</p>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Дерево решений</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {kb.facts.length} фактов · {kb.rules.filter((r) => r.enabled).length} правил
          </p>
        </div>
        <button
          onClick={handleFit}
          className="flex items-center gap-1.5 text-sm text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw size={13} /> По размеру
        </button>
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={13} className="text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-400">Показать слои:</span>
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
            <button
              onClick={() => setActiveTags([])}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              сбросить
            </button>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        {([
          { kind: 'input',   label: 'Входной факт' },
          { kind: 'derived', label: 'Промежуточный' },
          { kind: 'goal',    label: 'Целевой факт' },
        ] as const).map(({ kind, label }) => (
          <div key={kind} className="flex items-center gap-1.5">
            <span className={clsx('w-2.5 h-2.5 rounded-sm border', KIND_STYLE[kind].border, KIND_STYLE[kind].bg)} />
            {label}
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-4">
          <span className="w-5 h-0.5 bg-blue-400 rounded" /> tier1
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-0.5 bg-violet-400 rounded" /> tier2
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-0.5 bg-green-500 rounded" /> tier3
        </div>
      </div>

      {/* Flow canvas */}
      <div className="rounded-xl border border-gray-200 overflow-hidden" style={{ height: 560 }}>
        <ReactFlow
          nodes={stableNodes}
          edges={stableEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          onEdgeClick={(_, edge) =>
            setSelectedEdgeId((prev) => (prev === edge.id ? null : edge.id))
          }
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.1}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#e5e7eb" gap={20} />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(n) => {
              const kind = (n.data as NodeData).kind;
              return kind === 'input' ? '#93c5fd' : kind === 'goal' ? '#86efac' : '#c4b5fd';
            }}
            nodeStrokeWidth={0}
            className="!border !border-gray-200 !rounded-xl"
          />
        </ReactFlow>
      </div>

      {/* Edge tooltip */}
      {selectedEdge && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm">
          <p className="font-semibold text-indigo-800">{(selectedEdge.data as { ruleName: string }).ruleName}</p>
          <div className="mt-1 flex gap-4 text-xs text-indigo-600">
            <span>Приоритет: {(selectedEdge.data as { priority: number }).priority}</span>
            <span>Теги: {((selectedEdge.data as { tags: string[] }).tags).join(', ') || '—'}</span>
            <span className="font-mono">{selectedEdge.source} → {selectedEdge.target}</span>
          </div>
        </div>
      )}

      {stableNodes.length === 0 && (
        <p className="text-center text-sm text-gray-400 py-4">
          Нет фактов или правил для отображения.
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
