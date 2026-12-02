export function abs(n: bigint): bigint {
  return n < 0n ? -n : n;
}

export function mod(a: bigint, b: bigint): bigint {
  return ((a % b) + b) % b;
}

/**
 * Greatest common divisor. Always non-negative; gcd(0n, 0n) is 0n.
 */
export function gcd(a: bigint, b: bigint) {
  // iterative was waaaay faster than recursive
  let tmp;
  while (b !== 0n) {
    tmp = b;
    b = a % b;
    a = tmp;
  }

  return abs(a);
}

export function lcm(a: bigint, b: bigint) {
  a = abs(a);
  b = abs(b);
  if (a > b) {
    return (a / gcd(a, b)) * b;
  }
  return (b / gcd(b, a)) * a;
}

/**
 * Returns the modular multiplicative inverse of `a` modulo `m`,
 * or -1n if it does not exist. Uses the extended Euclidean algorithm.
 */
export function invmod(a: bigint, m: bigint): bigint {
  if (m <= 1n) {
    return -1n;
  }

  let [oldR, r] = [mod(a, m), m];
  let [oldS, s] = [1n, 0n];

  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }

  return oldR === 1n ? mod(oldS, m) : -1n;
}

export function modexp(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) {
      result = (result * base) % mod;
    }
    base = (base * base) % mod;
    exp /= 2n;
  }

  return result;
}
