module.exports.part1 = (input) => getDistanceWalked(input);

module.exports.part2 = (input) => getLongestDistanceWalked(input);

const getDistanceWalked = (input) => {
  // Precompute the distances between each pair of waypoints.
  const waypoints = 'roygbvroygbv'.split('');
  const distancesMap = new Map();
  for (let start = 0; start < 6; start++) {
    for (let steps = 1; steps < 7; steps++) {
      distancesMap.set(waypoints[start] + waypoints[(start + steps)], steps);
    }
  }

  // Walk the path and sum the distances.
  let distance = 0;
  let current = 'r';
  for (const next of input) {
    distance += distancesMap.get(current + next);
    current = next;
  }
  return distance;
}

const getLongestDistanceWalked = (input) => {
  // Precompute the distances between each pair of waypoints.
  // This time, for each starting waypoint, store the next waypoint for each possible number of steps (1-6).
  const waypoints = 'roygbvroygbv'.split('');
  const distancesMap = new Map();
  for (let start = 0; start < 6; start++) {
    distancesMap.set(
      waypoints[start],
      new Array(7).fill().map((_, steps) => waypoints[(start + steps)]))
  }

  // Tally the number of times each waypoint needs to be visited.
  const waypointTallies = new Map();
  input.split('').forEach((next) => {
    waypointTallies.set(next, waypointTallies.get(next) + 1 || 1);
  });

  let distance = 0;
  let current = 'r';
  while (waypointTallies.size > 0) {
    // Find the next waypoint yet to be visited that is furthest away from the current waypoint,
    // and add the distance to it to the total distance.
    // Then, remove that waypoint from the tally and set it as the current waypoint.
    const options = distancesMap.get(current);
    for (let steps = 6; steps > 0; steps--) {
      const next = options[steps];
      if (waypointTallies.has(next)) {
        // Add the distance to the next waypoint, plus 6 for each additional visit to that waypoint.
        distance += steps + 6 * (waypointTallies.get(next) - 1);
        waypointTallies.delete(next);
        current = next;
        break;
      }
    }
  }
  return distance;
}
