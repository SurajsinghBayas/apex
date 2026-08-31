import dagre from '@dagrejs/dagre';
import type { Node, Edge } from '@xyflow/react';

// Issue #15 §1.5 — Auto-layout with dagre (40KB vs elkjs 1.2MB)
// Perfect for the flat Legend → N Anchors tree topology.

const NODE_WIDTH  = 220;
const NODE_HEIGHT = 130;

/**
 * applyDagreLayout — computes x,y positions for a top-bottom tree layout.
 * Call whenever the graph structure changes (new plan event from SSE).
 */
export function applyDagreLayout(
  nodes: Node[],
  edges: Edge[]
): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'TB',   // top-to-bottom
    nodesep: 60,     // horizontal separation between sibling nodes
    ranksep: 80,     // vertical separation between ranks
  });

  nodes.forEach((node) =>
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  );
  edges.forEach((edge) => g.setEdge(edge.source, edge.target));

  dagre.layout(g);

  return nodes.map((node) => {
    const { x, y } = g.node(node.id);
    return {
      ...node,
      position: {
        x: x - NODE_WIDTH  / 2,
        y: y - NODE_HEIGHT / 2,
      },
    };
  });
}
