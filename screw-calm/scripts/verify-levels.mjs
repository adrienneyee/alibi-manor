import { LEVELS, PIN_COLORS, colorCounts, screwList } from "../js/levels.js";

const issues = [];
if (LEVELS.length < 30) issues.push(`only ${LEVELS.length} levels`);

for (const level of LEVELS) {
  const counts = colorCounts(level);
  const screws = screwList(level);
  if (screws.length < 6) issues.push(`level ${level.id} too few screws`);
  if (level.id >= 23 && screws.length < 80) issues.push(`level ${level.id} needs 80+ screws, has ${screws.length}`);
  if (level.id >= 31 && screws.length < 120) issues.push(`level ${level.id} needs 120+ screws, has ${screws.length}`);
  for (const part of level.parts) {
    if (!part.screws.length) issues.push(`level ${level.id} part ${part.id} has no screws`);
  }
  for (const color of level.colors) {
    if (!PIN_COLORS[color]) issues.push(`level ${level.id} unknown color ${color}`);
    if (!counts[color]) issues.push(`level ${level.id} unused color ${color}`);
  }
  for (const [color, count] of Object.entries(counts)) {
    if (count % 3 !== 0) issues.push(`level ${level.id} ${color} count ${count}`);
  }
  const sides = new Set();
  for (const screw of screws) {
    const [nx, ny, nz] = screw.normal;
    if (Math.abs(nx) > 0.5) sides.add("x");
    if (Math.abs(ny) > 0.5) sides.add("y");
    if (Math.abs(nz) > 0.5) sides.add("z");
  }
  if (level.id === 1 && sides.size < 2) issues.push("level 1 needs screws on more than one side");
}

if (issues.length) {
  for (const issue of issues) console.error("FAIL:", issue);
  process.exit(1);
}
console.log(`${LEVELS.length} levels verified`);
