import { describe, it } from "node:test";
import { allPaths } from "./algos.ts";
import { DirectedGraph } from "./directed-graph.ts";

describe("lib/graph/algos", () => {
  describe("allPaths", () => {
    it("should yield every path to a target in breadth-first order", (t) => {
      // A -> B -> D, A -> C -> D, D -> E
      const graph = new DirectedGraph<string>();
      graph.addEdge("A", "B");
      graph.addEdge("A", "C");
      graph.addEdge("B", "D");
      graph.addEdge("C", "D");
      graph.addEdge("D", "E");

      t.assert.deepEqual(Array.from(allPaths(graph, "A", "E")), [
        ["A", "B", "D", "E"],
        ["A", "C", "D", "E"],
      ]);
    });

    it("should yield paths to each of several targets", (t) => {
      const graph = new DirectedGraph<number>();
      graph.addEdge(0, 1);
      graph.addEdge(1, 2);
      graph.addEdge(0, 3);

      t.assert.deepEqual(Array.from(allPaths(graph, 0, 2, 3)), [
        [0, 3],
        [0, 1, 2],
      ]);
    });

    it("should yield the start when it is a target", (t) => {
      const graph = new DirectedGraph<number>();
      graph.addVertex(0);

      t.assert.deepEqual(Array.from(allPaths(graph, 0, 0)), [[0]]);
    });

    it("should yield nothing for an unreachable target", (t) => {
      const graph = new DirectedGraph<number>();
      graph.addEdge(0, 1);
      graph.addVertex(2);

      t.assert.deepEqual(Array.from(allPaths(graph, 0, 2)), []);
    });

    it("should terminate on cycles", (t) => {
      const graph = new DirectedGraph<number>();
      graph.addEdge(0, 1);
      graph.addEdge(1, 0);
      graph.addEdge(1, 2);

      t.assert.deepEqual(Array.from(allPaths(graph, 0, 2)), [[0, 1, 2]]);
    });
  });
});
