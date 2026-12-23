import { test } from "node:test";
import assert from "node:assert";
import { mm2d } from "algovivo";

test("grid", () => {
  const scene = new mm2d.Scene();
  const grid = new mm2d.background.Grid({
    scene: scene,
    rows: 1,
    cols: 1,
    innerCells: 1
  });
  assert.strictEqual(grid.numLines, 4);
  assert.strictEqual(grid.numVertices, 8);
  
  grid.set({
    rows: 1,
    cols: 1,
    innerCells: 1
  });
  assert.strictEqual(grid.numLines, 4);
  assert.strictEqual(grid.numVertices, 8);

  grid.set({
    rows: 2,
    cols: 3,
    innerCells: 2
  });
  assert.strictEqual(grid.numLines, 12);
  assert.strictEqual(grid.numVertices, 24);
});

test("grid set keeps previously assigned attributes", () => {
  const scene = new mm2d.Scene();
  const grid = new mm2d.background.Grid({
    scene: scene,
    rows: 1,
    cols: 1,
    innerCells: 2,
    primaryLineWidth: 0.1,
    secondaryLineWidth: 0.05
  });

  grid.set({ rows: 2, cols: 3 });
  assert.strictEqual(grid.innerCells, 2);
  assert.strictEqual(grid.primaryLineWidth, 0.1);
  assert.strictEqual(grid.secondaryLineWidth, 0.05);
  assert.strictEqual(grid.numLines, 12);
  assert.deepStrictEqual(new Set(grid.lineWidths), new Set([0.1, 0.05]));
});
