module.exports.part1 = (input) => {
  return middle(parseConnections(input));
};

module.exports.part2 = (input, { target, lights123 }) => {
  const connections = parseConnections(input);
  const lightCoordinates = lights123.map(parseCoordinate);
  const anyEdge = getEntireEdge(connections);
  const coords = getEntireGrid(connections, anyEdge);

  const [light1X, light1Y] = coords.get(1);
  const [light2X, light2Y] = coords.get(2);
  const [light3X, light3Y] = coords.get(3);
  const [light4X, light4Y] = coords.get(target);

  lightCoordinates.unshift(undefined);

  // "light1": [2, 1], -- 11,20
  // "light2": [0, 2], -- 10,22
  // "light3": [2, 0], -- 12,20
  // "target": [0, 0], -- 12,22 (12-y, 22-x)

  // light1: [ 4,13] -- 47,30
  // light2: [33,31] -- 29,59
  // light3: [ 9, 4] -- 56,35
  // target: [31,17] -- 43,57 (60-y, 26+x)

  // Everything below here is to accommodate the various
  // orientations that the lights might be in.
  // As they may not be in the same orientation, rotation,
  // etc., we need to try translating the X's forwards and
  // backwards, and the Y's forwards and backwards,
  // and swapping the X's & Y's
  // To help achieve this, a helper function is used that
  // attempts a simple forward/backward mapping translation
  // If that doesn't work, then we need to rotate (swap the
  // X's & Y's) and try again.

  // function to map the supplied a1-3 values by an offset
  // if a valid offset works for a1,a2,a3 (to d1,d2,d3) then
  // the result for a4 is returned
  // first try with a simple additive offset
  // second try with a reverse negative offset
  const mapped = (a1, a2, a3, a4, d1, d2, d3) => {
    const d = d1 - a1;
    if (a2 + d === d2 && a3 + d === d3) return a4 + d;
    const o = a1 + d1;
    if (o - a2 === d2 && o - a3 === d3) return o - a4;
  };

  // Try mapping the target X using the X's of the lights
  let targetX = mapped(
    light1X,
    light2X,
    light3X,
    light4X,
    lightCoordinates[1][0],
    lightCoordinates[2][0],
    lightCoordinates[3][0],
  );

  if (targetX) {
    // that worked so now map the target Y using the Y's of the lights
    const targetY = mapped(
      light1Y,
      light2Y,
      light3Y,
      light4Y,
      lightCoordinates[1][1],
      lightCoordinates[2][1],
      lightCoordinates[3][1],
    );
    return coordinate(targetX, targetY);
  }

  // Instead, map the target X using the Y's of the lights
  targetX = mapped(
    light1Y,
    light2Y,
    light3Y,
    light4Y,
    lightCoordinates[1][0],
    lightCoordinates[2][0],
    lightCoordinates[3][0],
  );

  if (targetX) {
    // Finally map the target Y using the X's of the lights
    const targetY = mapped(
      light1X,
      light2X,
      light3X,
      light4X,
      lightCoordinates[1][1],
      lightCoordinates[2][1],
      lightCoordinates[3][1],
    );
    return coordinate(targetX, targetY);
  }
};

const parseConnections = (input) =>
  // returns a map of [k,v] where
  // - k = the light id
  // - v = all adjacent lights
  // this includes both directions so if light 1 has light 2 in its list,
  // then light 2 will also have light 1 in its list
  input.reduce((connections, line) => {
    const [aStr, list] = line.split("-");
    const a = Number(aStr);
    list.split(",").forEach((bStr) => {
      const b = Number(bStr);
      if (!connections.has(a)) connections.set(a, []);
      if (!connections.has(b)) connections.set(b, []);
      connections.get(a).push(b);
      connections.get(b).push(a);
    });
    return connections;
  }, new Map());

const parseCoordinate = (input) => input.split(",").map(Number);
const coordinate = (x, y) => `${x},${y}`;

const middle = (connections) => {
  // get all the edges (including corners)
  let edges = filterForEdge(connections);
  const visited = new Set();
  // keep looping until we only have a single light in `edges`
  while (edges.length > 1) {
    // add all the keys to the visited set
    edges.forEach(([k]) => visited.add(k));
    // find the next candidates to test
    // - anything adjacent that hasn't already been visited
    const unique = new Set();
    for (const [, candidates] of edges) {
      for (const candidate of candidates) {
        if (!visited.has(candidate)) unique.add(candidate);
      }
    }
    // turn them back into the same shape as `edges` above
    // - an array of [k,v]
    const mapped = [...unique].map((c) => [c, connections.get(c)]);
    // update edges to the new array and try again
    edges = mapped;
  }
  //return the key (id) of the first light in the array
  return edges[0][0];
};

const filterForEdge = (connections) =>
  [...connections].filter(([, v]) => v.length <= 3);

const getEntireEdge = (connections) => {
  const candidates = new Map(filterForEdge(connections));
  let current = [...candidates].find(([, v]) => v.length === 2)[0];
  const edge = new Set([current]);

  while (true) {
    const next = candidates.get(current);
    const valid = next.filter((c) => candidates.has(c) && !edge.has(c));

    if (next.length === 2 && edge.size > 1)
      // we've reached another corner so return the resultant edge
      return edge;

    current = valid[0];
    edge.add(current);
  }
};

const getEntireGrid = (connections, edge) => {
  // assuming first edge is the top horizontal edge
  const grid = new Map();
  const coords = new Map();
  [...edge].forEach((id, ix) => grid.set(coordinate(ix, 0), id));
  [...edge].forEach((id, ix) => coords.set(id, [ix, 0]));

  for (let y = 1; y < edge.size; y++)
    for (let x = 0; x < edge.size; x++) {
      //get all neighbours of tree above the current position
      const neighbours = connections.get(grid.get(coordinate(x, y - 1)));
      const next = neighbours.filter((n) => !coords.has(n));
      // next should always only contain 1 neighbour
      // TODO: remove this check is we don't need it
      if (next.length != 1) {
        throw new Error("this shouldn't happen");
      }
      grid.set(coordinate(x, y), next[0]);
      coords.set(next[0], [x, y]);
    }

  return coords;
};
