import { DirectedGraph } from "../../lib/graph/directed-graph.ts";
import { createSolverWithLineArray } from "../../solution.ts";

function parseGraph(input: Array<string>) {
  const graph = new DirectedGraph<string>();

  for (const line of input) {
    const [rawSrc, ...dsts] = line.split(" ");
    const src = rawSrc.slice(0, -1);
    for (const dst of dsts) {
      graph.addEdge(src, dst);
    }
  }

  return graph;
}

function countPaths(
  g: DirectedGraph<string>,
  from: string,
  target: string,
  memo: Map<string, number> = new Map(),
): number {
  if (from === target) {
    return 1;
  }

  if (memo.has(from)) {
    return memo.get(from)!;
  }

  let total = 0;
  for (const neighbor of g.neighbors(from)) {
    total += countPaths(g, neighbor, target, memo);
  }

  memo.set(from, total);

  return total;
}

function solveFirst(graph: DirectedGraph<string>): number {
  return countPaths(graph, "you", "out");
}

function solveSecond(graph: DirectedGraph<string>): number {
  const dacToFft = countPaths(graph, "dac", "fft");
  const fftToDac = countPaths(graph, "fft", "dac");

  // At most one order is possible, since paths in both directions would form
  // a cycle. Only the outer legs of the possible order are counted.

  if (dacToFft === 0) {
    return (
      countPaths(graph, "svr", "fft") *
      fftToDac *
      countPaths(graph, "dac", "out")
    );
  } else {
    return (
      countPaths(graph, "svr", "dac") *
      dacToFft *
      countPaths(graph, "fft", "out")
    );
  }
}

export default createSolverWithLineArray(async (input) => {
  const graph = parseGraph(input);

  return {
    first: solveFirst(graph),
    second: solveSecond(graph),
  };
});
