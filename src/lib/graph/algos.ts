import type { DirectedGraph } from "./directed-graph.ts";

/**
 * A path stored as a linked list from its last vertex back to the start,
 * so extending a path by one vertex is O(1) and shares the prefix.
 */
interface PathNode<V> {
  vertex: V;
  parent: PathNode<V> | null;
  length: number;
}

function toArray<V>(node: PathNode<V>): Array<V> {
  const path = new Array<V>(node.length);
  for (let n: PathNode<V> | null = node; n !== null; n = n.parent) {
    path[n.length - 1] = n.vertex;
  }
  return path;
}

export function* allPaths<V>(
  graph: DirectedGraph<V>,
  from: V,
  ...to: Array<V>
): Generator<Array<V>> {
  const targets = new Set(to);
  const visited = new Set<V>();
  const queue: Array<PathNode<V>> = [{ vertex: from, parent: null, length: 1 }];

  // Read with a moving head index: Array.shift() is O(n)
  for (let head = 0; head < queue.length; head++) {
    const path = queue[head];
    const node = path.vertex;
    visited.add(node);

    if (targets.has(node)) {
      yield toArray(path);
    }

    for (const neighbor of graph.neighbors(node)) {
      if (!visited.has(neighbor)) {
        queue.push({ vertex: neighbor, parent: path, length: path.length + 1 });
      }
    }
  }
}
