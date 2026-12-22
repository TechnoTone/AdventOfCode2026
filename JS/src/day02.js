module.exports.part1 = (input) => getDistanceWalked(input);

module.exports.part2 = (input) => getLongestDistanceWalked(input);

const waypoints = "roygbvroygbv".split("");
const distances = new Map();
const nextWaypoints = new Map();

for (let start = 0; start < 6; start++) {
  const options = new Array(7);
  for (let steps = 1; steps < 7; steps++) {
    options[steps] = waypoints[start + steps];
    if (steps > 0) {
      distances.set(waypoints[start] + waypoints[start + steps], steps);
    }
  }
  nextWaypoints.set(waypoints[start], options);
}

const getDistanceWalked = (input) => {
  let distance = 0;
  let current = "r";
  for (const next of input) {
    distance += distances.get(current + next);
    current = next;
  }
  return distance;
};

const getLongestDistanceWalked = (input) => {
  const waypointTallies = new Map();
  for (const next of input) {
    waypointTallies.set(next, waypointTallies.get(next) + 1 || 1);
  }

  let distance = 0;
  let current = "r";
  while (waypointTallies.size > 0) {
    // Find the next waypoint yet to be visited that is furthest away from the current waypoint,
    // and add the distance to it to the total distance.
    // Then, remove that waypoint from the tally and set it as the current waypoint.
    const options = nextWaypoints.get(current);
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
};
