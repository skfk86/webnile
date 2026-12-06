// أدوات «استوديو ويب نايل» داخل المحرر: طيّ الكتل، أدلة المسافات البادئة، ومعاينة الألوان بجانب الكود
import {EditorView, ViewPlugin, Decoration, WidgetType} from '@codemirror/view';
import {RangeSetBuilder} from '@codemirror/state';
import {foldGutter, foldKeymap, codeFolding} from '@codemirror/language';
import {keymap} from '@codemirror/view';

// ── طيّ الكتل: سهم صغير في الهامش يطوي الوسم أو الدالة أو قاعدة CSS ──
function marker(open) {
  const s = document.createElement('span');
  s.className = 'cm-fold-m' + (open ? ' o' : '');
  s.setAttribute('aria-label', open ? 'طيّ الكتلة' : 'فتح الكتلة');
  s.textContent = '›';
  return s;
}
export const folding = [
  codeFolding({placeholderDOM: (view, onclick) => {
    const s = document.createElement('span');
    s.className = 'cm-foldPlaceholder';
    s.textContent = '⋯';
    s.setAttribute('aria-label', 'كتلة مطوية، اضغط لفتحها');
    s.onclick = onclick;
    return s;
  }}),
  foldGutter({markerDOM: marker}),
  keymap.of(foldKeymap),
];

// ── أدلة المسافات البادئة: خط رفيع لكل مستوى (كل مسافتين) ──
const guide = Decoration.mark({class: 'cm-ig'});
function guides(view) {
  const b = new RangeSetBuilder();
  for (const {from, to} of view.visibleRanges) {
    for (let pos = from; pos <= to;) {
      const line = view.state.doc.lineAt(pos);
      const m = /^ +/.exec(line.text);
      if (m) for (let i = 0; i + 2 <= m[0].length; i += 2) b.add(line.from + i, line.from + i + 2, guide);
      pos = line.to + 1;
    }
  }
  return b.finish();
}
export const indentGuides = ViewPlugin.fromClass(class {
  constructor(v) { this.decorations = guides(v); }
  update(u) { if (u.docChanged || u.viewportChanged) this.decorations = guides(u.view); }
}, {decorations: v => v.decorations});

// ── معاينة الألوان: مربع صغير بجانب #hex و rgb() و hsl() في CSS وفي style ──
class Swatch extends WidgetType {
  constructor(c) { super(); this.c = c; }
  eq(o) { return o.c === this.c; }
  toDOM() { const s = document.createElement('span'); s.className = 'cm-sw'; s.style.setProperty('--c', this.c); s.setAttribute('aria-hidden', 'true'); return s; }
  ignoreEvent() { return true; }
}
const COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgba?|hsla?)\([^()\n]{3,60}\)/g;
function swatches(view) {
  const b = new RangeSetBuilder();
  for (const {from, to} of view.visibleRanges) {
    const text = view.state.sliceDoc(from, to);
    COLOR.lastIndex = 0;
    let m;
    while ((m = COLOR.exec(text))) {
      const at = from + m.index, prev = view.state.sliceDoc(Math.max(0, at - 1), at);
      if (m[0][0] === '#' && /[\w&]/.test(prev)) continue; // ليس لوناً: &#123; أو معرّف
      if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', m[0])) continue;
      b.add(at, at, Decoration.widget({widget: new Swatch(m[0]), side: -1}));
    }
  }
  return b.finish();
}
export const colorSwatches = ViewPlugin.fromClass(class {
  constructor(v) { this.decorations = swatches(v); }
  update(u) { if (u.docChanged || u.viewportChanged) this.decorations = swatches(u.view); }
}, {decorations: v => v.decorations});

export const studioTheme = EditorView.baseTheme({
  '.cm-ig': {boxShadow: 'inset 1px 0 0 var(--sx-guide, rgba(140,150,170,.16))'},
  '.cm-sw': {display: 'inline-block', width: '.8em', height: '.8em', margin: '0 4px 0 1px', verticalAlign: '-.06em',
    borderRadius: '3px', background: 'var(--c)', boxShadow: '0 0 0 1px rgba(255,255,255,.35), 0 0 0 2px rgba(0,0,0,.35)'},
  '.cm-foldGutter .cm-gutterElement': {display: 'flex', alignItems: 'center', justifyContent: 'center', width: '16px', padding: '0'},
  '.cm-fold-m': {display: 'inline-block', color: 'var(--sx-fold, #6B7385)', fontSize: '1.05em', lineHeight: '1', transform: 'rotate(0deg)', transition: 'transform .15s', cursor: 'pointer', padding: '0 2px'},
  '.cm-fold-m.o': {transform: 'rotate(90deg)'},
  '.cm-foldPlaceholder': {display: 'inline-block', margin: '0 4px', padding: '0 6px', borderRadius: '6px', border: 'none',
    background: 'var(--sx-fold-bg, rgba(94,230,208,.14))', color: 'var(--sx-fold-fg, #5EE6D0)', cursor: 'pointer', fontWeight: '700'},
});

export const studio = [folding, indentGuides, colorSwatches, studioTheme];
