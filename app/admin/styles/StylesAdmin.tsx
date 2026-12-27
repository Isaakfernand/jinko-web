'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import type { DesignTokens } from '@/lib/design-tokens';
import { TOKEN_DEFAULTS } from '@/lib/design-tokens';
import { renderRichText } from '@/lib/richText';

type BlockId = 'hero' | 'quote' | 'body';
type HandleDir = 'se' | 'sw' | 'ne' | 'nw' | 'e' | 'w' | 's' | 'n';

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: {
  label: string; value: number; min: number; max: number;
  step?: number; unit?: string; onChange: (v: number) => void;
}) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6B6B6B' }}>{label}</span>
        <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums', color: '#0A0A0A', fontWeight: 500 }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#1A1A1A', cursor: 'pointer' }} />
    </label>
  );
}

function SectionHead({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase',
      color: '#B0B0B0', borderTop: '1px solid #E6E6E6',
      paddingTop: 16, marginTop: 20, marginBottom: 12,
    }}>{children}</div>
  );
}

function TextField({ label, value, onChange, rows = 2 }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={{ fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6B6B6B', marginBottom: 4 }}>{label}</div>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%', resize: 'vertical', boxSizing: 'border-box',
          padding: '8px 10px', borderRadius: 4, border: '1px solid #E0E0E0',
          fontSize: 13, fontFamily: 'inherit', lineHeight: 1.5, color: '#0A0A0A',
        }}
      />
    </label>
  );
}

function ResizableBlock({ id, selected, onSelect, onDrag, children, hint }: {
  id: BlockId; selected: boolean; onSelect: () => void;
  onDrag: (dx: number, dy: number, dir: HandleDir) => void;
  children: React.ReactNode; hint: string;
}) {
  const dragRef = useRef<{ x: number; y: number; dir: HandleDir } | null>(null);
  const boxRef  = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    if (!selected || !boxRef.current) { setDims(null); return; }
    const measure = () => {
      if (!boxRef.current) return;
      const r = boxRef.current.getBoundingClientRect();
      setDims({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [selected]);

  const startDrag = useCallback((e: React.MouseEvent, dir: HandleDir) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = { x: e.clientX, y: e.clientY, dir };
    const onMove = (me: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = me.clientX - dragRef.current.x;
      const dy = me.clientY - dragRef.current.y;
      dragRef.current.x = me.clientX;
      dragRef.current.y = me.clientY;
      onDrag(dx, dy, dir);
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [onDrag]);

  const h = (cursor: string): React.CSSProperties => ({
    position: 'absolute', width: 10, height: 10,
    background: '#000000', border: '2px solid #fff',
    borderRadius: 2, cursor, zIndex: 10,
  });

  return (
    <div ref={boxRef} onClick={(e) => { e.stopPropagation(); onSelect(); }} style={{
      position: 'relative', display: 'inline-block',
      outline: selected ? '2px solid #000000' : '2px solid transparent',
      outlineOffset: 8, cursor: 'default', userSelect: 'none',
    }}>
      {children}

      {selected && (
        <div style={{
          position: 'absolute', top: -26, left: 0,
          background: '#000000', color: '#fff', fontSize: 10,
          padding: '2px 7px', borderRadius: 3, whiteSpace: 'nowrap',
          pointerEvents: 'none', fontFamily: 'monospace',
        }}>{hint}</div>
      )}

      {selected && dims && (
        <div style={{
          position: 'absolute', bottom: -22, right: 0,
          background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 10,
          padding: '2px 6px', borderRadius: 3, whiteSpace: 'nowrap',
          pointerEvents: 'none', fontFamily: 'monospace',
        }}>{dims.w} × {dims.h}</div>
      )}

      {selected && (
        <>
          <div onMouseDown={(e) => startDrag(e, 'nw')} style={{ ...h('nw-resize'), top: -6, left: -6 }} />
          <div onMouseDown={(e) => startDrag(e, 'ne')} style={{ ...h('ne-resize'), top: -6, right: -6 }} />
          <div onMouseDown={(e) => startDrag(e, 'sw')} style={{ ...h('sw-resize'), bottom: -6, left: -6 }} />
          <div onMouseDown={(e) => startDrag(e, 'se')} style={{ ...h('se-resize'), bottom: -6, right: -6 }} />
          <div onMouseDown={(e) => startDrag(e, 'n')} style={{ ...h('n-resize'), top: -6, left: '50%', transform: 'translateX(-50%)' }} />
          <div onMouseDown={(e) => startDrag(e, 's')} style={{ ...h('s-resize'), bottom: -6, left: '50%', transform: 'translateX(-50%)' }} />
          <div onMouseDown={(e) => startDrag(e, 'w')} style={{ ...h('w-resize'), top: '50%', left: -6, transform: 'translateY(-50%)' }} />
          <div onMouseDown={(e) => startDrag(e, 'e')} style={{ ...h('e-resize'), top: '50%', right: -6, transform: 'translateY(-50%)' }} />
        </>
      )}
    </div>
  );
}

export function StylesAdmin({ initial }: { initial: DesignTokens }) {
  const [t, setT] = useState<DesignTokens>(initial);
  const [selected, setSelected] = useState<BlockId | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  function set<K extends keyof DesignTokens>(key: K, val: DesignTokens[K]) {
    setT((prev) => ({ ...prev, [key]: val }));
  }

  useEffect(() => {
    const el = document.getElementById('__jinko_style_preview') ?? (() => {
      const s = document.createElement('style');
      s.id = '__jinko_style_preview';
      document.head.appendChild(s);
      return s;
    })();
    el.textContent = `
      :root {
        --dt-quote-size:   ${t.quoteFontSize}px;
        --dt-quote-lh:     ${t.quoteLineHeight};
        --dt-quote-weight: ${t.quoteFontWeight};
        --dt-quote-width:  ${t.quoteMaxWidth}ch;
        --dt-hero-size:    ${t.heroFontSize}px;
        --dt-hero-lh:      ${t.heroLineHeight};
        --dt-hero-ls:      ${t.heroLetterSpacing / 100}em;
        --dt-body-size:    ${t.bodyFontSize}px;
        --dt-body-lh:      ${t.bodyLineHeight};
        --gold:            ${t.goldColor};
      }
    `;
    return () => { el.textContent = ''; };
  }, [t]);

  const handleDrag = useCallback((id: BlockId, dx: number, dy: number, dir: HandleDir) => {
    setT((prev) => {
      const next = { ...prev };
      const isH = ['e','w','se','sw','ne','nw'].includes(dir);
      const isV = ['s','n','se','sw','ne','nw'].includes(dir);
      const sx  = ['w','sw','nw'].includes(dir) ? -1 : 1;
      const sy  = ['n','ne','nw'].includes(dir) ? -1 : 1;
      if (id === 'hero') {
        if (isH) next.heroFontSize   = clamp(prev.heroFontSize + dx * sx * 0.5, 40, 140);
        if (isV) next.heroLineHeight = clamp(+(prev.heroLineHeight + dy * sy * 0.003).toFixed(2), 0.85, 1.5);
      }
      if (id === 'quote') {
        if (isH && dir !== 'e' && dir !== 'w') next.quoteFontSize = clamp(prev.quoteFontSize + dx * sx * 0.3, 24, 80);
        if (isV) next.quoteLineHeight = clamp(+(prev.quoteLineHeight + dy * sy * 0.003).toFixed(2), 1.0, 2.0);
        if (dir === 'e') next.quoteMaxWidth = clamp(prev.quoteMaxWidth + dx * 0.08, 14, 40);
        if (dir === 'w') next.quoteMaxWidth = clamp(prev.quoteMaxWidth - dx * 0.08, 14, 40);
      }
      if (id === 'body') {
        if (isH) next.bodyFontSize   = clamp(prev.bodyFontSize + dx * sx * 0.15, 12, 22);
        if (isV) next.bodyLineHeight = clamp(+(prev.bodyLineHeight + dy * sy * 0.003).toFixed(2), 1.2, 2.2);
      }
      return next;
    });
  }, []);

  async function save() {
    setStatus('saving');
    try {
      const res = await fetch('/api/styles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(t),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 2000);
    } catch { setStatus('error'); }
  }

  const btn: React.CSSProperties = {
    padding: '10px 20px', borderRadius: 4, fontSize: 12, fontWeight: 600,
    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', border: 'none',
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', minHeight: '100vh', fontFamily: 'system-ui,sans-serif', background: '#F4F4F4' }}>

      <aside style={{ background: '#fff', borderRight: '1px solid #E6E6E6', padding: '28px 24px', overflowY: 'auto' }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 4 }}>JINKO Admin</div>
          <div style={{ fontSize: 17, fontWeight: 600, color: '#0A0A0A' }}>Style Editor</div>
          <div style={{ fontSize: 11, color: '#B0B0B0', marginTop: 6, lineHeight: 1.5 }}>
            Click a block, drag handles to resize. Edit the wording under Text below.
          </div>
        </div>
        {selected && (
          <div style={{ background: '#F4F4F4', border: '1px solid #E6E6E6', borderRadius: 4, padding: '8px 12px', marginBottom: 12, fontSize: 11, color: '#1A1A1A' }}>
            Corners = font size · Side edges = width
          </div>
        )}

        <SectionHead>Founder Quote</SectionHead>
        <Slider label="Font Size"   value={Math.round(t.quoteFontSize)}  min={24}  max={80}  unit="px"     onChange={(v) => set('quoteFontSize', v)} />
        <Slider label="Line Height" value={t.quoteLineHeight}            min={1.0} max={2.0} step={0.05}  onChange={(v) => set('quoteLineHeight', v)} />
        <Slider label="Font Weight" value={t.quoteFontWeight}            min={300} max={700} step={100}   onChange={(v) => set('quoteFontWeight', v)} />
        <Slider label="Max Width"   value={Math.round(t.quoteMaxWidth)}  min={14}  max={40}  unit="ch"    onChange={(v) => set('quoteMaxWidth', v)} />

        <SectionHead>Hero Heading</SectionHead>
        <Slider label="Font Size"      value={Math.round(t.heroFontSize)}  min={40}   max={140} unit="px"       onChange={(v) => set('heroFontSize', v)} />
        <Slider label="Line Height"    value={t.heroLineHeight}            min={0.85} max={1.5} step={0.05}    onChange={(v) => set('heroLineHeight', v)} />
        <Slider label="Letter Spacing" value={t.heroLetterSpacing}         min={-6}   max={4}   unit="×0.01em" onChange={(v) => set('heroLetterSpacing', v)} />

        <SectionHead>Body Text</SectionHead>
        <Slider label="Font Size"   value={Math.round(t.bodyFontSize)}  min={12}  max={22}  unit="px"    onChange={(v) => set('bodyFontSize', v)} />
        <Slider label="Line Height" value={t.bodyLineHeight}            min={1.2} max={2.2} step={0.05} onChange={(v) => set('bodyLineHeight', v)} />

        <SectionHead>Brand Colour · Gold</SectionHead>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <input type="color" value={t.goldColor} onChange={(e) => set('goldColor', e.target.value)}
            style={{ width: 36, height: 36, border: 'none', cursor: 'pointer', borderRadius: 4 }} />
          <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#0A0A0A' }}>{t.goldColor.toUpperCase()}</span>
        </label>

        <SectionHead>Text · 文字</SectionHead>
        <div style={{ fontSize: 10, color: '#B0B0B0', marginBottom: 12, lineHeight: 1.5 }}>
          New line = line break. Wrap a phrase in **double asterisks** to gold-underline it.
        </div>
        <TextField label="Hero · 中文"  value={t.heroTextZh}  onChange={(v) => set('heroTextZh', v)}  rows={2} />
        <TextField label="Hero · EN"    value={t.heroTextEn}  onChange={(v) => set('heroTextEn', v)}  rows={3} />
        <TextField label="Quote · 中文" value={t.quoteTextZh} onChange={(v) => set('quoteTextZh', v)} rows={3} />
        <TextField label="Quote · EN"   value={t.quoteTextEn} onChange={(v) => set('quoteTextEn', v)} rows={3} />
        <TextField label="Body · 中文"  value={t.bodyTextZh}  onChange={(v) => set('bodyTextZh', v)}  rows={3} />
        <TextField label="Body · EN"    value={t.bodyTextEn}  onChange={(v) => set('bodyTextEn', v)}  rows={3} />

        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          <button onClick={save} disabled={status === 'saving'} style={{
            ...btn,
            background: status === 'saved' ? '#1A1A1A' : status === 'error' ? '#000000' : '#0A0A0A',
            color: '#fff', flex: 1,
          }}>
            {status === 'saving' ? 'Saving…' : status === 'saved' ? '✓ Saved' : status === 'error' ? 'Error' : 'Save'}
          </button>
          <button onClick={() => { setT(TOKEN_DEFAULTS); setStatus('idle'); }}
            style={{ ...btn, background: '#F4F4F4', color: '#4A4A4A' }}>
            Reset
          </button>
        </div>
        <div style={{ fontSize: 10, color: '#B0B0B0', marginTop: 8, lineHeight: 1.5 }}>Saves site-wide immediately. Canvas previews the Chinese text.</div>
      </aside>

      <div style={{ padding: '48px 56px', overflowY: 'auto' }} onClick={() => setSelected(null)}>
        <style>{`.jinko-canvas .accent{border-bottom:1px solid ${t.goldColor};padding-bottom:2px;}`}</style>
        <div style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 28 }}>
          Canvas · click a block · drag handles to resize · W&times;H shown live
        </div>

        <div className="jinko-canvas" style={{
          background: '#fff', borderRadius: 4,
          boxShadow: '0 1px 4px rgba(0,0,0,.08),0 8px 32px rgba(0,0,0,.06)',
          padding: '64px 72px', minHeight: 700,
          display: 'flex', flexDirection: 'column', gap: 64,
        }}>

          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 20 }}>Hero Heading</div>
            <ResizableBlock id="hero" selected={selected === 'hero'}
              onSelect={() => setSelected('hero')}
              onDrag={(dx, dy, dir) => handleDrag('hero', dx, dy, dir)}
              hint={`${Math.round(t.heroFontSize)}px  lh ${t.heroLineHeight}  ls ${t.heroLetterSpacing}×0.01em`}>
              <h1 style={{
                fontFamily: 'var(--font-display,Georgia,serif)',
                fontSize: Math.round(t.heroFontSize),
                lineHeight: t.heroLineHeight,
                letterSpacing: `${t.heroLetterSpacing / 100}em`,
                fontWeight: 500, color: '#0A0A0A', margin: 0,
              }}>
                {renderRichText(t.heroTextZh)}
              </h1>
            </ResizableBlock>
          </div>

          <div style={{ background: '#0A0A0A', padding: '48px 56px', borderRadius: 2 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#6B6B6B', marginBottom: 24 }}>Founder Quote</div>
            <ResizableBlock id="quote" selected={selected === 'quote'}
              onSelect={() => setSelected('quote')}
              onDrag={(dx, dy, dir) => handleDrag('quote', dx, dy, dir)}
              hint={`${Math.round(t.quoteFontSize)}px  lh ${t.quoteLineHeight}  w ${t.quoteFontWeight}  max ${Math.round(t.quoteMaxWidth)}ch`}>
              <blockquote style={{
                fontFamily: 'var(--font-display,Georgia,serif)',
                fontSize: Math.round(t.quoteFontSize),
                lineHeight: t.quoteLineHeight,
                fontWeight: t.quoteFontWeight,
                maxWidth: `${t.quoteMaxWidth}ch`,
                letterSpacing: '-0.01em', margin: 0, color: '#FFFFFF',
              }}>
                {renderRichText(t.quoteTextZh)}
              </blockquote>
            </ResizableBlock>
            <cite style={{
              display: 'block', marginTop: 28, fontStyle: 'normal',
              fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.6)',
            }}>— 創立者 · 二〇二六年</cite>
          </div>

          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 20 }}>Body Text</div>
            <ResizableBlock id="body" selected={selected === 'body'}
              onSelect={() => setSelected('body')}
              onDrag={(dx, dy, dir) => handleDrag('body', dx, dy, dir)}
              hint={`${Math.round(t.bodyFontSize)}px  lh ${t.bodyLineHeight}`}>
              <p style={{
                fontFamily: 'var(--font-body,system-ui,sans-serif)',
                fontSize: Math.round(t.bodyFontSize),
                lineHeight: t.bodyLineHeight,
                color: '#4A4A4A', margin: 0, maxWidth: '56ch',
              }}>
                {renderRichText(t.bodyTextZh)}
              </p>
            </ResizableBlock>
          </div>

          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B0B0B0', marginBottom: 16 }}>Gold Colour</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 4, background: t.goldColor }} />
              <div style={{ width: 100, height: 3, borderRadius: 2, background: t.goldColor }} />
              <span style={{ fontSize: 14, color: t.goldColor, fontWeight: 600 }}>珍光 JINKO</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
