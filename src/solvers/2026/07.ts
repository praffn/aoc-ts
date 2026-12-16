import {
  makeVec2,
  manhattan,
  scale,
  sub,
  zero,
  type Vec2,
} from "../../lib/linalg/vec2.ts";
import { createSolverWithLineArray } from "../../solution.ts";

/**
 * Every input line is a linear equation over the positions of named locations:
 *
 *   "N is at x,y"           N          = (x, y)
 *   "N is +dx,+dy from F"   N - F      = (dx, dy)
 *   "N is between A and B"  2N - A - B = (0, 0)
 *
 * The coefficients are the same for both axes, so the right-hand side is a
 * Vec2 and a single elimination solves x and y together.
 */
type Equation = {
  coefficients: Map<string, number>;
  rhs: Vec2;
};

/** Coefficients smaller than this are treated as zero. */
const EPSILON = 1e-9;

function parseVec2(str: string): Vec2 {
  const [x, y] = str.split(",").map((n) => Number.parseInt(n));
  return makeVec2(x, y);
}

function addTerm(
  coefficients: Map<string, number>,
  name: string,
  value: number,
) {
  const next = (coefficients.get(name) ?? 0) + value;
  if (Math.abs(next) < EPSILON) {
    coefficients.delete(name);
  } else {
    coefficients.set(name, next);
  }
}

function makeEquation(terms: Iterable<[string, number]>, rhs: Vec2): Equation {
  const coefficients = new Map<string, number>();
  for (const [name, value] of terms) {
    addTerm(coefficients, name, value);
  }
  return { coefficients, rhs };
}

function parseLine(line: string): Equation {
  const words = line.split(" ");
  const name = words[0];

  if (words[2] === "at") {
    return makeEquation([[name, 1]], parseVec2(words[3]));
  }

  if (words[2] === "between") {
    const [a, b] = [words[3], words[5]];
    return makeEquation(
      [
        [name, 2],
        [a, -1],
        [b, -1],
      ],
      zero,
    );
  }

  const [diff, from] = [parseVec2(words[2]), words[4]];
  return makeEquation(
    [
      [name, 1],
      [from, -1],
    ],
    diff,
  );
}

/** equation *= factor */
function scaleEquation(equation: Equation, factor: number) {
  for (const [name, value] of equation.coefficients) {
    equation.coefficients.set(name, value * factor);
  }
  equation.rhs = scale(equation.rhs, factor);
}

/** target -= factor * source */
function subtractScaled(target: Equation, source: Equation, factor: number) {
  for (const [name, value] of source.coefficients) {
    addTerm(target.coefficients, name, -factor * value);
  }
  target.rhs = sub(target.rhs, scale(source.rhs, factor));
}

/** The term with the largest magnitude, which is the most stable pivot. */
function largestTerm(equation: Equation): [string, number] {
  let best: [string, number] = ["", 0];
  for (const term of equation.coefficients) {
    if (Math.abs(term[1]) > Math.abs(best[1])) {
      best = term;
    }
  }
  return best;
}

/**
 * Gauss-Jordan elimination. Returns the reduced rows keyed by their pivot
 * name. Each row has coefficient 1 on its pivot and contains no other pivot,
 * so a row holding only its pivot gives that location's position; any other
 * names left in it are free, and the pivot is not determined.
 */
function eliminate(equations: Array<Equation>): Map<string, Equation> {
  const pivots = new Map<string, Equation>();

  for (const equation of equations) {
    const row = makeEquation(equation.coefficients, equation.rhs);

    // Cancel every name that already has a pivot row. Pivot rows contain no
    // other pivots, so this never reintroduces one.
    for (const name of [...row.coefficients.keys()]) {
      const factor = row.coefficients.get(name);
      const pivotRow = pivots.get(name);
      if (factor !== undefined && pivotRow) {
        subtractScaled(row, pivotRow, factor);
      }
    }

    if (row.coefficients.size === 0) {
      if (manhattan(row.rhs) > 1e-6) {
        throw new Error("eliminate: equations are inconsistent");
      }
      continue;
    }

    const [pivot, value] = largestTerm(row);
    scaleEquation(row, 1 / value);

    // Keep the existing pivot rows free of the new pivot.
    for (const other of pivots.values()) {
      const factor = other.coefficients.get(pivot);
      if (factor !== undefined) {
        subtractScaled(other, row, factor);
      }
    }

    pivots.set(pivot, row);
  }

  return pivots;
}

/** Rounds away floating point noise without hiding real fractions. */
function snap(v: number): number {
  const rounded = Math.round(v);
  return Math.abs(v - rounded) < 1e-6 ? rounded : v;
}

/** The positions of every location the equations pin down. */
function solve(equations: Array<Equation>): Map<string, Vec2> {
  const positions = new Map<string, Vec2>();
  for (const [name, row] of eliminate(equations)) {
    if (row.coefficients.size === 1) {
      positions.set(name, makeVec2(snap(row.rhs.x), snap(row.rhs.y)));
    }
  }
  return positions;
}

function format(position: Vec2 | undefined) {
  return position ? `${position.x},${position.y}` : 0;
}

export default createSolverWithLineArray(async (input) => {
  const positions = solve(input.map(parseLine));

  return {
    first: format(positions.get("SHOVEL")),
    second: format(positions.get("X")),
  };
});
