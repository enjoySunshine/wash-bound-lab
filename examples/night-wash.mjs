function el(name) {
  const node = {
    nodeType: 1,
    nodeName: name,
    tagName: name,
    attrs: {},
    children: [],
    style: {},
    parentNode: null,
    appendChild(c) {
      c.parentNode = this;
      this.children.push(c);
      return c;
    },
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    },
    setAttributeNS(_n, k, v) {
      this.attrs[k] = String(v);
    },
    removeAttribute(k) {
      delete this.attrs[k];
    },
    getAttribute(k) {
      return this.attrs[k];
    },
    querySelector() {
      return null;
    },
    get childNodes() {
      return this.children;
    },
    get lastChild() {
      return this.children[this.children.length - 1] || null;
    },
    removeChild(c) {
      const i = this.children.indexOf(c);
      if (i >= 0) this.children.splice(i, 1);
      return c;
    },
    getContext() {
      return {
        measureText() {
          return {
            width: 0,
            actualBoundingBoxAscent: 0,
            actualBoundingBoxDescent: 0,
          };
        },
      };
    },
  };
  return node;
}

globalThis.document = {
  createElementNS: (_n, n) => el(n),
  createElement: (n) => el(n),
  body: el('body'),
};
globalThis.window = globalThis;

const Two = (await import('../src/two.js')).default;

const two = new Two({ type: Two.Types.svg, width: 640, height: 480 });
const shared = two.makeLinearGradient(
  0,
  0,
  1,
  0,
  new Two.Stop(0, '#223344'),
  new Two.Stop(1, '#ddeeff')
);
const board = two.makeRectangle(30, 15, 100, 40);
board.linewidth = 8;
board.fill = shared;
const side = two.makeRectangle(10, 10, 40, 20);
side.linewidth = 8;
side.fill = shared;
const band = two.makeLinearGradient(
  0,
  0.5,
  1,
  0.5,
  new Two.Stop(0, '#111111'),
  new Two.Stop(1, '#eeeeee')
);
const mid = two.makeRectangle(0, 0, 80, 20);
mid.linewidth = 6;
mid.fill = band;
const pinned = two.makeLinearGradient(
  12,
  4,
  40,
  18,
  new Two.Stop(0, '#000000'),
  new Two.Stop(1, '#ffffff')
);
pinned.units = 'userSpaceOnUse';
const pin = two.makeRectangle(0, 0, 30, 10);
pin.fill = pinned;
const group = two.makeGroup();
group.translation.set(10, 0);
const hungGrad = two.makeLinearGradient(
  0,
  0,
  1,
  0,
  new Two.Stop(0, '#333333'),
  new Two.Stop(1, '#cccccc')
);
const hung = two.makeRectangle(0, 0, 20, 10);
hung.linewidth = 2;
hung.fill = hungGrad;
group.add(hung);

function find(id) {
  const stack = [two.renderer.domElement];
  while (stack.length) {
    const node = stack.pop();
    if (node.attrs && node.attrs.id === id) return node;
    for (const child of node.children || []) stack.push(child);
  }
  return null;
}

function row(name, shape, grad, parent) {
  const elem = shape._renderer.elem;
  const fill = elem.getAttribute('fill') || '';
  const id = fill.replace('url(#', '').replace(')', '');
  const node = find(id);
  const stops = (node && node.children ? node.children : [])
    .map((stop) => `${stop.attrs.offset} ${stop.attrs['stop-color']}`)
    .join(' | ');
  const parentTransform = parent
    ? parent._renderer.elem.getAttribute('transform') || ''
    : '';
  console.log(
    [
      name,
      (node && node.getAttribute('gradientUnits')) || '',
      (node && node.getAttribute('x1')) || '',
      (node && node.getAttribute('y1')) || '',
      (node && node.getAttribute('x2')) || '',
      (node && node.getAttribute('y2')) || '',
      grad.units,
      grad.left.x,
      grad.left.y,
      grad.right.x,
      grad.right.y,
      shape.linewidth,
      elem.getAttribute('transform') || '',
      parentTransform,
      stops,
    ].join('\t')
  );
}

const lines = [
  ['board', board, shared, null],
  ['side', side, shared, null],
  ['mid', mid, band, null],
  ['pin', pin, pinned, null],
  ['hung', hung, hungGrad, group],
];

two.update();
for (const item of lines) row(...item);
board.position.set(50, 15);
two.update();
row('board2', board, shared, null);
row('side2', side, shared, null);
