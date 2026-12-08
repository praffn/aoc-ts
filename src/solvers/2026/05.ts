import { sum } from "../../lib/iter.ts";
import { createSolverWithString } from "../../solution.ts";

type ButtonAppend = { type: "append"; value: number };
type ButtonMul = { type: "mul"; value: number };
type ButtonDiv = { type: "div"; value: number };
type ButtonReplace = { type: "replace"; from: number; to: number };
type ButtonOctal = { type: "octal" };
type ButtonBackspace = { type: "backspace" };

type Button =
  | ButtonAppend
  | ButtonMul
  | ButtonDiv
  | ButtonReplace
  | ButtonOctal
  | ButtonBackspace;

function parseButton(raw: string): Button {
  const button = raw.slice(1, -1);

  if (button === "bksp") {
    return { type: "backspace" };
  }

  if (button === "oct") {
    return { type: "octal" };
  }

  if (button.startsWith("*")) {
    return { type: "mul", value: Number.parseInt(button.slice(1)) };
  }

  if (button.startsWith("/")) {
    return { type: "div", value: Number.parseInt(button.slice(1)) };
  }

  if (button.includes("->")) {
    const [from, to] = button.split("->");
    return {
      type: "replace",
      from: Number.parseInt(from),
      to: Number.parseInt(to),
    };
  }

  return { type: "append", value: Number.parseInt(button) };
}

function toOctal(value: number): number {
  let result = 0;
  let multiplier = 1;
  while (value > 0) {
    result += (value % 8) * multiplier;
    value = Math.floor(value / 8);
    multiplier *= 10;
  }

  return result;
}

function replace(value: number, from: number, to: number): number {
  if (value === 0) {
    if (from === 0) {
      return to;
    }
    return value;
  }

  let result = 0;
  let multiplier = 1;
  while (value > 0) {
    const d = value % 10;
    result += (d === from ? to : d) * multiplier;
    value = Math.floor(value / 10);
    multiplier *= 10;
  }

  return result;
}

function press(button: Button, value: number): number {
  switch (button.type) {
    case "backspace":
      return Math.floor(value / 10);
    case "octal":
      return toOctal(value);
    case "replace":
      return replace(value, button.from, button.to);
    case "mul":
      return value * button.value;
    case "div":
      return Math.floor(value / button.value);
    case "append":
      return value * 10 + button.value;
  }
}

function collectFirst(
  value: number,
  count: number,
  buttons: Array<Button>,
  seen: Set<number>,
): void {
  if (count === 3) {
    seen.add(value);
    return;
  }

  for (const button of buttons) {
    collectFirst(press(button, value), count + 1, buttons, seen);
  }
}

function solveFirst(buttons: Array<Button>): number {
  const seen = new Set<number>();
  collectFirst(0, 0, buttons, seen);
  return sum(seen);
}

function solveSecond(buttons: Array<Button>): number {
  const seen = new Set<number>([0]);
  const stack = [0];

  while (stack.length > 0) {
    const value = stack.pop()!;
    for (const button of buttons) {
      const newValue = press(button, value);
      if (newValue < 10_000 && !seen.has(newValue)) {
        seen.add(newValue);
        stack.push(newValue);
      }
    }
  }

  return sum(seen);
}

export default createSolverWithString(async (input) => {
  const buttons = input.split(" ").map(parseButton);

  return {
    first: solveFirst(buttons),
    second: solveSecond(buttons),
  };
});
