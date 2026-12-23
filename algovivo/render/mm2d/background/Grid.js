function makeGridData(args) {
  const { cellSize, rows, cols, x0, y0, primaryLineWidth, secondaryLineWidth } = args;
  const innerDivs = args.innerCells;

  const x = [];
  const lineIndices = [];
  const lineWidths = [];

  const y1 = y0 + rows * cellSize;
  const x1 = x0 + cols * cellSize;

  function makeLines(n, addVertices) {
    for (let i = 0; i < n + 1; i++) {
      const _innerDivs = (i == n) ? 1 : innerDivs;
      for (let i1 = 0; i1 < _innerDivs; i1++) {
        // why * 2? because every line creates 2 vertices
        const idx = lineIndices.length * 2;
        addVertices(i, i1, _innerDivs, x);
        lineIndices.push([idx, idx + 1]);
        if (i1 == 0) {
          lineWidths.push(primaryLineWidth);
        } else {
          lineWidths.push(secondaryLineWidth);
        }
      }
    }
  }

  // rows
  makeLines(rows, (i, i1, _innerDivs, x) => {
    const _y0 = y0 + i * cellSize;
    const _y1 = y0 + (i + 1) * cellSize;
    const t = i1 / _innerDivs;
    const _y = _y0 * (1 - t) + _y1 * t;
    x.push([x0, _y]);
    x.push([x1, _y]);
  });

  // columns
  makeLines(cols, (i, i1, _innerDivs, x) => {
    const _x0 = x0 + i * cellSize
    const _x1 = x0 + (i + 1) * cellSize
    const t = i1 / _innerDivs;
    const _x = _x0 * (1 - t) + _x1 * t;
    x.push([_x, y0]);
    x.push([_x, y1]);
  });

  return { x, lineIndices, lineWidths };
}

export default class Grid {
  constructor(args = {}) {
    if (args.scene == null) {
      throw new Error("scene required");
    }

    const color = (args.color == null) ? "rgba(0, 0, 0, 0.30)" : args.color;

    const mesh = this.mesh = args.scene.addMesh();

    this.set(args);

    mesh.vertexShader.renderVertex = () => {}

    mesh.lineShader.renderLine = Grid.makeGridLineShader({
      grid: this,
      color: color
    });
  }

  get numVertices() {
    return this.mesh.pos.length;
  }

  get numLines() {
    return this.mesh.lines.length;
  }

  set(args = {}) {
    const cellSize = this.cellSize = args.cellSize ?? this.cellSize ?? 1;
    const innerCells = this.innerCells = args.innerCells ?? this.innerCells ?? 3;
    const rows = this.rows = args.rows ?? this.rows ?? 3;
    const cols = this.cols = args.cols ?? this.cols ?? 4;
    const x0 = this.x0 = args.x0 ?? this.x0 ?? -2;
    const y0 = this.y0 = args.y0 ?? this.y0 ?? 0;
    const primaryLineWidth = this.primaryLineWidth = args.primaryLineWidth ?? this.primaryLineWidth ?? 0.03;
    const secondaryLineWidth = this.secondaryLineWidth = args.secondaryLineWidth ?? this.secondaryLineWidth ?? 0.008;

    const mesh = this.mesh;

    const { x, lineIndices, lineWidths } = makeGridData({
      cellSize,
      innerCells,
      rows, cols,
      x0, y0,
      primaryLineWidth, secondaryLineWidth
    });
    mesh.pos = x;
    mesh.lines = lineIndices;
    this.lineWidths = lineWidths;
  }

  static makeGridLineShader(args = {}) {
    if (args.grid == null) {
      throw new Error("grid required");
    }
    const grid = args.grid;
    const color = (args.color == null) ? "black" : args.color;
    return (args) => {
      const ctx = args.ctx;
      const a = args.a;
      const b = args.b;
      const camera = args.camera;
      const scale = camera.inferScale();

      ctx.beginPath();
      ctx.strokeStyle = color;
      const lineWidth = grid.lineWidths[args.id];

      ctx.lineWidth = lineWidth * scale;
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.closePath();
      ctx.stroke();
    }
  }
}
