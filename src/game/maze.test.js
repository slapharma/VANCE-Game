import { describe, it, expect } from 'vitest';
import { generateDailyMaze, TILE } from './maze.js';

describe('generateDailyMaze', () => {
  it('produces a 15x17 grid', () => {
    const m = generateDailyMaze('epavance-2026-04-21');
    expect(m.width).toBe(15);
    expect(m.height).toBe(17);
    expect(m.grid.length).toBe(17);
    expect(m.grid[0].length).toBe(15);
  });

  it('is deterministic for the same seed', () => {
    const a = generateDailyMaze('epavance-2026-04-21');
    const b = generateDailyMaze('epavance-2026-04-21');
    expect(a.grid).toEqual(b.grid);
    expect(a.pelletCount).toBe(b.pelletCount);
  });

  it('produces different grids for different seeds', () => {
    const a = generateDailyMaze('epavance-2026-04-21');
    const b = generateDailyMaze('epavance-2026-04-22');
    expect(a.grid).not.toEqual(b.grid);
  });

  it('is horizontally symmetric', () => {
    const m = generateDailyMaze('epavance-2026-04-21');
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < Math.floor(m.width / 2); x++) {
        expect(m.grid[y][x]).toBe(m.grid[y][m.width - 1 - x]);
      }
    }
  });

  it('has a solid outer border', () => {
    const m = generateDailyMaze('epavance-2026-04-21');
    for (let x = 0; x < m.width; x++) {
      expect(m.grid[0][x]).toBe(TILE.WALL);
      expect(m.grid[m.height - 1][x]).toBe(TILE.WALL);
    }
  });

  it('has at least 4 power capsules', () => {
    const m = generateDailyMaze('epavance-2026-04-21');
    let powers = 0;
    for (let y = 0; y < m.height; y++) {
      for (let x = 0; x < m.width; x++) {
        if (m.grid[y][x] === TILE.POWER) powers++;
      }
    }
    expect(powers).toBeGreaterThanOrEqual(4);
  });

  it('exports playerStart inside the maze bounds', () => {
    const m = generateDailyMaze('epavance-2026-04-21');
    expect(m.playerStart.x).toBeGreaterThan(0);
    expect(m.playerStart.x).toBeLessThan(m.width - 1);
    expect(m.playerStart.y).toBeGreaterThan(0);
    expect(m.playerStart.y).toBeLessThan(m.height - 1);
  });

  // Integrity: every DOT/POWER must be reachable from playerStart.
  // Run across many seeds so the guarantee holds for the full set of
  // daily mazes players will encounter, not just one.
  it('never strands a pellet behind walls (60 seeds)', () => {
    for (let i = 0; i < 60; i++) {
      const seed = `epavance-integrity-${i}`;
      const m = generateDailyMaze(seed);
      const reachable = reachableFromStart(m);
      for (let y = 0; y < m.height; y++) {
        for (let x = 0; x < m.width; x++) {
          const c = m.grid[y][x];
          if (c === TILE.DOT || c === TILE.POWER) {
            if (!reachable[y][x]) {
              throw new Error(
                `Seed "${seed}" strands a pellet at (${x}, ${y}) — tile type ${c}`,
              );
            }
          }
        }
      }
    }
  });
});

/**
 * Test-side flood fill — mirrors the engine's player traversal rules
 * (walls and gate block; tunnel row wraps horizontally).
 */
function reachableFromStart(maze) {
  const W = maze.width, H = maze.height;
  const seen = Array.from({ length: H }, () => Array(W).fill(false));
  const stack = [[maze.playerStart.x, maze.playerStart.y]];
  seen[maze.playerStart.y][maze.playerStart.x] = true;
  while (stack.length) {
    const [x, y] = stack.pop();
    const ns = [[x, y - 1], [x, y + 1], [x - 1, y], [x + 1, y]];
    if (y === maze.tunnelY) {
      if (x === 0) ns.push([W - 1, y]);
      if (x === W - 1) ns.push([0, y]);
    }
    for (const [nx, ny] of ns) {
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      if (seen[ny][nx]) continue;
      const c = maze.grid[ny][nx];
      if (c === TILE.WALL || c === TILE.GATE) continue;
      seen[ny][nx] = true;
      stack.push([nx, ny]);
    }
  }
  return seen;
}
