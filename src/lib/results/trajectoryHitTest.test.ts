import { describe, expect, it } from "vitest";
import {
  createSeriesHitTest,
  visualDistanceToSeries,
  type PlotCursorProjection,
} from "./trajectoryHitTest";

const cursor = (overrides: Partial<PlotCursorProjection> = {}): PlotCursorProjection => ({
  idx: 0,
  left: 50,
  top: 0,
  plotWidth: 100,
  plotHeight: 100,
  xMin: 0,
  xMax: 10,
  yMin: 0,
  yMax: 100,
  ...overrides,
});

describe("visualDistanceToSeries", () => {
  it("measures against the visible clipped segment at the plot edge", () => {
    const d = visualDistanceToSeries(
      cursor(),
      [0, 10],
      [50, 150],
    );

    expect(d).toBeLessThan(1e-9);
  });

  it("ignores segments that are fully outside the plot rectangle", () => {
    const d = visualDistanceToSeries(
      cursor({ left: 50, top: 0 }),
      [0, 10],
      [150, 150],
    );

    expect(d).toBe(Infinity);
  });

  it("searches by cursor x-position when the uPlot index is stale", () => {
    const x = Array.from({ length: 101 }, (_, i) => i);
    const y = Array<number | null>(101).fill(150);
    y[50] = 90;
    y[51] = 10;

    const d = visualDistanceToSeries(
      cursor({ idx: 10, left: 50, top: 50, xMax: 100 }),
      x,
      y,
    );

    expect(d).toBeLessThan(1);
  });
});

describe("createSeriesHitTest", () => {
  // Deterministic pseudo-random walks, some leaving the plot, some with gaps.
  const noise = (k: number) => {
    const v = Math.sin(k * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  const x = Array.from({ length: 401 }, (_, i) => i);
  const walks = Array.from({ length: 200 }, (_, w) => {
    let y = 50 + (noise(w + 1) - 0.5) * 160;
    return x.map((i) => {
      y += (noise(w * 1000 + i + 7) - 0.5) * 8;
      return noise(w * 977 + i * 31) < 0.01 ? null : y;
    });
  });

  it("agrees with the full measurement for every series under the limit", () => {
    let near = 0;
    for (let c = 0; c < 60; c++) {
      const at = cursor({
        idx: Math.floor(noise(c + 0.5) * 400),
        left: noise(c + 0.1) * 600,
        top: noise(c + 0.2) * 300,
        plotWidth: 600,
        plotHeight: 300,
        xMax: 400,
      });
      const distance = createSeriesHitTest(at, x);
      for (const walk of walks) {
        const full = visualDistanceToSeries(at, x, walk);
        for (const limit of [10, 40]) {
          const quick = distance(walk, limit);
          if (full < limit) {
            near++;
            expect(quick).toBe(full);
          } else {
            expect(quick).toBeGreaterThanOrEqual(limit);
          }
        }
      }
    }
    expect(near).toBeGreaterThan(500);
  });

  it("agrees with a distance measured point by point along the line", () => {
    const toPx = (at: PlotCursorProjection, i: number, y: number): [number, number] => [
      ((i - at.xMin) / (at.xMax - at.xMin)) * at.plotWidth,
      (1 - (y - at.yMin) / (at.yMax - at.yMin)) * at.plotHeight,
    ];
    const STEPS = 60;
    const STEP_ERROR_PX = 0.3;
    const LIMIT = 20;
    let near = 0;
    for (let c = 0; c < 30; c++) {
      const at = cursor({
        idx: Math.floor(noise(c + 0.5) * 400),
        left: noise(c + 0.1) * 600,
        top: noise(c + 0.2) * 300,
        plotWidth: 600,
        plotHeight: 300,
        xMax: 400,
      });
      const distance = createSeriesHitTest(at, x);
      for (const gappy of walks.slice(0, 80)) {
        let held = 50;
        const walk = gappy.map((y) => (held = y ?? held));
        let sampled = Infinity;
        for (let i = 0; i < 400; i++) {
          const [ax, ay] = toPx(at, i, walk[i]);
          const [bx, by] = toPx(at, i + 1, walk[i + 1]);
          if (bx < at.left - 2 * LIMIT || ax > at.left + 2 * LIMIT) continue;
          for (let k = 0; k <= STEPS; k++) {
            const px = ax + ((bx - ax) * k) / STEPS;
            const py = ay + ((by - ay) * k) / STEPS;
            if (py < 0 || py > at.plotHeight) continue;
            sampled = Math.min(sampled, Math.hypot(px - at.left, py - at.top));
          }
        }
        const quick = distance(walk, LIMIT);
        if (sampled < LIMIT - STEP_ERROR_PX) {
          near++;
          expect(quick).toBeLessThanOrEqual(sampled + 1e-9);
          expect(quick).toBeGreaterThan(sampled - STEP_ERROR_PX * 5);
        } else {
          expect(quick).toBeGreaterThan(LIMIT - STEP_ERROR_PX * 5);
        }
      }
    }
    expect(near).toBeGreaterThan(100);
  });
});
