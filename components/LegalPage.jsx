import Eyebrow from "./Eyebrow";

// A value from lib/legal.js, or a highlighted [placeholder] while VGA has not supplied it.
export function Fill({ value, label }) {
  if (value) return <>{value}</>;
  return <mark className="rounded bg-orange/20 px-1 font-semibold text-orange-deep">[{label}]</mark>;
}

export function H2({ children }) {
  return <h2 className="mt-12 text-xl leading-7 font-semibold tracking-[-0.02em] text-forest md:text-2xl md:leading-8">{children}</h2>;
}

export function P({ children }) {
  return <p className="mt-4 leading-relaxed font-medium text-forest/75">{children}</p>;
}

export function List({ items }) {
  return (
    <ul className="mt-4 grid list-disc gap-2 pl-5 leading-relaxed font-medium text-forest/75 marker:text-orange">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function Table({ head, rows }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-forest/10 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-forest text-soft">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-forest/8">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 align-top leading-relaxed font-medium text-forest/75">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LegalPage({ title, effective, children }) {
  return (
    <section className="bg-cream pt-44 pb-24 sm:pt-52">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <Eyebrow>Legal and privacy</Eyebrow>
        <h1 className="display mt-5 text-3xl leading-9 font-bold text-forest md:text-4xl md:leading-[44px] lg:text-5xl lg:leading-[56px]">{title}</h1>
        <dl className="mt-6 grid gap-1 text-sm font-medium text-forest/65">
          <div className="flex gap-2">
            <dt className="font-bold text-forest">Effective date:</dt>
            <dd><Fill value={effective} label="Date" /></dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-bold text-forest">Website:</dt>
            <dd>valuegradeagency.com</dd>
          </div>
        </dl>
        <div className="mt-10 border-t border-forest/10 pt-2">{children}</div>
      </div>
    </section>
  );
}
