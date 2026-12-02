import { min, powerSet } from "../../lib/iter.ts";
import { createSolverWithLineArray } from "../../solution.ts";

interface Machine {
  /** Bitmask of the lights that must be on, bit `i` being light `i` */
  lights: number;
  /** Each button lists the indices of the lights/counters it affects */
  buttons: Array<Array<number>>;
  joltages: Array<number>;
}

/**
 * A combination of buttons, each pressed exactly once.
 */
interface Combo {
  /** Number of buttons pressed */
  presses: number;
  /** How much each counter is increased by */
  effect: Array<number>;
}

function parse(input: Array<string>): Array<Machine> {
  return input.map((line) => {
    const [lightsPart, ...rest] = line.split(" ");
    const joltagesPart = rest.pop()!;

    let lights = 0;
    for (let i = 1; i < lightsPart.length - 1; i++) {
      if (lightsPart[i] === "#") {
        lights |= 1 << (i - 1);
      }
    }

    const buttons = rest.map((button) =>
      button
        .slice(1, -1)
        .split(",")
        .map((n) => Number.parseInt(n))
    );

    const joltages = joltagesPart
      .slice(1, -1)
      .split(",")
      .map((n) => Number.parseInt(n));

    return { lights, buttons, joltages };
  });
}

/**
 * Returns the bitmask of the odd entries in `counters`, i.e. which lights
 * would be on if the counters were light toggles.
 */
function parity(counters: Array<number>): number {
  let mask = 0;
  for (let i = 0; i < counters.length; i++) {
    if (counters[i] % 2 === 1) {
      mask |= 1 << i;
    }
  }
  return mask;
}

/**
 * Pressing a button twice is the same as not pressing it at all (for the
 * lights), so every interesting way of pressing buttons is some subset of
 * them pressed once. We compute all of those subsets up front and group them
 * by the light pattern they produce.
 */
function getCombosByParity(machine: Machine): Map<number, Array<Combo>> {
  const combos = new Map<number, Array<Combo>>();

  for (const buttons of powerSet(machine.buttons)) {
    const effect = machine.joltages.map(() => 0);
    for (const button of buttons) {
      for (const i of button) {
        effect[i]++;
      }
    }

    const key = parity(effect);
    if (!combos.has(key)) {
      combos.set(key, []);
    }
    combos.get(key)!.push({ presses: buttons.length, effect });
  }

  return combos;
}

function solveFirst(
  machine: Machine,
  combos: Map<number, Array<Combo>>
): number {
  return min(combos.get(machine.lights)!.map((combo) => combo.presses))!;
}

/**
 * Any valid way of reaching the target can be split into the buttons pressed
 * an odd number of times (a combo) and the rest, which are all pressed an
 * even number of times. The combo must match the parity of the target, and
 * the even remainder is just twice some solution for `(target - combo) / 2`.
 *
 * So we recurse: try every combo with the right parity that doesn't overshoot,
 * halve what's left, and solve that smaller problem.
 */
function solveSecond(
  machine: Machine,
  combos: Map<number, Array<Combo>>
): number {
  const cache = new Map<string, number>();

  function fewestPresses(target: Array<number>): number {
    if (target.every((n) => n === 0)) {
      return 0;
    }

    const key = target.join(",");
    if (cache.has(key)) {
      return cache.get(key)!;
    }

    let best = Infinity;
    for (const { presses, effect } of combos.get(parity(target)) ?? []) {
      if (effect.some((n, i) => n > target[i])) {
        continue;
      }

      const half = target.map((n, i) => (n - effect[i]) / 2);
      best = Math.min(best, presses + 2 * fewestPresses(half));
    }

    cache.set(key, best);
    return best;
  }

  return fewestPresses(machine.joltages);
}

export default createSolverWithLineArray(async (input) => {
  const machines = parse(input);

  let first = 0;
  let second = 0;

  for (const machine of machines) {
    const combos = getCombosByParity(machine);
    first += solveFirst(machine, combos);
    second += solveSecond(machine, combos);
  }

  return {
    first,
    second,
  };
});
