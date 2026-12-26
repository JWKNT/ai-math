// A result may belong to more than one subject. Keep the title index in one
// place so filtering never repeats a result or changes its reading order.
export const subjects = [
  ['Algebra', 'M5 3H2v18h3M19 3h3v18h-3M7 8h4m-2-2v4m5-2h4M7 16h4m3 0h4m-2-2v4'],
  ['Analysis', 'M2 15C5 15 6 4 9 4s3 16 6 16 4-10 7-10M2 12h20'],
  ['Computation', 'M2 5h5v14H2zM12 5v14M10 19h4M10 7l2-2M17 5h5v14h-5z'],
  ['Geometry', 'M3 20 13 3l8 17ZM8 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0'],
  ['Graphs', 'M5 7 12 19 19 6M7 6h10M2 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M17 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M9.5 19a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0'],
  ['Number theory', 'M7 4 4 20M15 4l-3 16M2 10l18-2M1 16l18-2'],
  ['Physics', 'M3 5q4-4 9 7t9 7M3 19q4 4 9-7t9-7M2 12h20']
];

export const bySlug = {
  'z-diophantine-in-q': ['Number theory', 'Algebra'],
  'exponential-time-hypothesis': ['Computation'],
  'quasi-riemann-hypothesis': ['Number theory', 'Analysis'],
  'kakeya-conjecture': ['Geometry', 'Analysis'],
  'jacobian-conjecture': ['Algebra'],
  'unit-distance-problem': ['Geometry', 'Graphs'],
  'hilberts-tenth-problem': ['Number theory', 'Computation'],
  'unique-games': ['Computation', 'Graphs'],
  'navier-stokes': ['Analysis', 'Physics'],
  'hadamard-matrices': ['Algebra'],
  'non-sofic-groups': ['Algebra'],
  'subquadratic-3sum': ['Computation'],
  'all-pairs-shortest-paths': ['Computation', 'Graphs'],
  'quantum-parallel-repetition': ['Physics', 'Computation'],
  'multicolor-triangle-ramsey': ['Graphs'],
  'erdos-sos': ['Graphs'],
  'cycle-double-cover': ['Graphs'],
  'kothe-conjecture': ['Algebra'],
  'sendov-conjecture': ['Analysis', 'Algebra'],
  'crouzeix-conjecture': ['Analysis', 'Algebra'],
  'ehrhart-volume': ['Geometry', 'Number theory'],
  'borsuk-dimension-63': ['Geometry'],
  'sphere-packing': ['Geometry'],
  'multiplication-below-n-log-n': ['Computation'],
  'connes-rigidity': ['Algebra', 'Analysis'],
  'nine-loop-amplitude': ['Physics'],
  'aaronson-ambainis': ['Computation', 'Physics']
};
