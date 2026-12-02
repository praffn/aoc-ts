import { modexp as bigModexp } from "./bigmath.ts";

export function mod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

/**
 * Greatest common divisor. Always non-negative; gcd(0, 0) is 0.
 */
export function gcd(a: number, b: number) {
  // iterative was waaaay faster than recursive
  let tmp;
  while (b !== 0) {
    tmp = b;
    b = a % b;
    a = tmp;
  }

  return Math.abs(a);
}

export function lcm(a: number, b: number) {
  a = Math.abs(a);
  b = Math.abs(b);
  if (a > b) {
    return (a / gcd(a, b)) * b;
  }
  return (b / gcd(b, a)) * a;
}

/**
 * Returns the modular multiplicative inverse of `a` modulo `m`,
 * or -1 if it does not exist. Uses the extended Euclidean algorithm.
 */
export function invmod(a: number, m: number): number {
  if (m <= 1) {
    return -1;
  }

  let [oldR, r] = [mod(a, m), m];
  let [oldS, s] = [1, 0];

  while (r !== 0) {
    const q = Math.floor(oldR / r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }

  return oldR === 1 ? mod(oldS, m) : -1;
}

// Largest modulus where (mod - 1) ** 2 still fits in a float64 exactly
const MAX_SAFE_MULMOD = Math.floor(Math.sqrt(Number.MAX_SAFE_INTEGER));

export function modexp(base: number, exp: number, mod: number): number {
  if (mod === 1) return 0;
  if (mod > MAX_SAFE_MULMOD) {
    // Intermediate products would exceed 2^53 and lose precision
    return Number(
      bigModexp(BigInt(base), BigInt(exp), BigInt(mod))
    );
  }
  let result = 1;
  base = ((base % mod) + mod) % mod;
  while (exp > 0) {
    if (exp % 2 === 1) {
      result = (result * base) % mod;
    }
    base = (base * base) % mod;
    exp = Math.floor(exp / 2);
  }

  return result;
}

export function divmod(
  a: number,
  b: number
): [quotient: number, remainder: number] {
  return [Math.floor(a / b), mod(a, b)];
}

export function digitConcat(a: number, b: number): number;
export function digitConcat(a: number, b: number, base: number): number;
export function digitConcat(a: number, b: number, base = 10): number {
  let m = base;
  while (m <= b) {
    m *= base;
  }

  return a * m + b;
}
