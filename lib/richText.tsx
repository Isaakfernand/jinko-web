/* =============================================================
   JINKO · Tiny rich-text renderer for admin-editable copy.
   - "\n"          → line break
   - "**phrase**"  → <span class="accent">phrase</span> (gold underline)
   Pure & dependency-free, safe in both server and client components.
   ============================================================= */
import React from 'react';

function renderAccents(line: string, keyBase: string): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return (
        <span className="accent" key={`${keyBase}-a${i}`}>
          {p.slice(2, -2)}
        </span>
      );
    }
    return <React.Fragment key={`${keyBase}-t${i}`}>{p}</React.Fragment>;
  });
}

/** Render editable copy (with \n and **accent**) to React nodes. */
export function renderRichText(text: string): React.ReactNode {
  const lines = (text || '').split('\n');
  return lines.map((line, i) => (
    <React.Fragment key={`l${i}`}>
      {i > 0 && <br />}
      {renderAccents(line, `l${i}`)}
    </React.Fragment>
  ));
}
