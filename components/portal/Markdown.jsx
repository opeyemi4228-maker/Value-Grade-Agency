// A small Markdown renderer for campaign briefs: headings, paragraphs, bullet and numbered lists,
// dividers, simple tables, **bold**, *italic*, `code` and [links](https://…). It builds React
// elements only (never raw HTML), so text from Grade can't inject markup or scripts.

function safeHref(href) {
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:" ? url.href : null;
  } catch {
    return null;
  }
}

function inline(text, keyBase = "i") {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\s][^*]*)\*|_([^_\s][^_]*)_|`([^`]+)`|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\))/g;
  let last = 0;
  let m;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${n++}`;
    if (m[2] || m[3]) out.push(<strong key={key} className="font-semibold text-forest">{m[2] || m[3]}</strong>);
    else if (m[4] || m[5]) out.push(<em key={key}>{m[4] || m[5]}</em>);
    else if (m[6]) out.push(<code key={key} className="rounded bg-forest/[0.06] px-1 py-0.5 text-[0.92em]">{m[6]}</code>);
    else {
      const href = safeHref(m[8]);
      out.push(href ? <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-forest underline decoration-orange underline-offset-2">{m[7]}</a> : m[7]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (row) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export default function Markdown({ text }) {
  const lines = String(text || "").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;
    if (!line.trim()) { i++; continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls = level === 1 ? "text-[1.2rem] font-bold" : level === 2 ? "text-[1.05rem] font-bold" : "text-[0.95rem] font-semibold";
      blocks.push(<p key={key} role="heading" aria-level={Math.min(level + 2, 6)} className={`mt-5 first:mt-0 text-forest ${cls}`}>{inline(h[2], key)}</p>);
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { blocks.push(<hr key={key} className="my-5 border-forest/10" />); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] || "")) {
      const head = cells(line);
      const rows = [];
      i += 2;
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      blocks.push(
        <div key={key} className="my-4 overflow-x-auto rounded-xl ring-1 ring-forest/10">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-forest/[0.04]"><tr>{head.map((c, j) => <th key={j} className="px-3 py-2 font-semibold text-forest">{inline(c, `${key}h${j}`)}</th>)}</tr></thead>
            <tbody className="divide-y divide-forest/[0.06]">{rows.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j} className="px-3 py-2 text-forest/75">{inline(c, `${key}r${ri}c${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    const bullet = /^\s*[-*+]\s+/;
    const numbered = /^\s*\d+[.)]\s+/;
    if (bullet.test(line) || numbered.test(line)) {
      const ordered = numbered.test(line);
      const re = ordered ? numbered : bullet;
      const items = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ""));
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={key} className={`my-3 space-y-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-orange-deep`}>
          {items.map((it, j) => <li key={j}>{inline(it, `${key}l${j}`)}</li>)}
        </List>,
      );
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6})\s/.test(lines[i]) && !bullet.test(lines[i]) && !numbered.test(lines[i])) para.push(lines[i++]);
    blocks.push(<p key={key} className="my-3 first:mt-0">{inline(para.join(" "), key)}</p>);
  }
  return <div className="text-[14px] leading-6 font-medium text-forest/75">{blocks}</div>;
}
