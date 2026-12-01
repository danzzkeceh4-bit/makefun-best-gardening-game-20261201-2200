// Kebun Senja — random.js
// PRNG seedable mulberry32: angka acak yang bisa diulang dari seed yang sama,
// supaya staging screenshot (?seed=N) deterministik antar run.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Angka acak bulat dalam [min, max] dari fungsi next() yang diberikan.
export function randInt(next, min, max) {
  return min + Math.floor(next() * (max - min + 1));
}

// Pilih satu elemen array secara acak dari fungsi next() yang diberikan.
export function pick(next, arr) {
  return arr[Math.floor(next() * arr.length)];
}

// Benar dengan peluang p (0..1) dari fungsi next() yang diberikan.
export function chance(next, p) {
  return next() < p;
}
