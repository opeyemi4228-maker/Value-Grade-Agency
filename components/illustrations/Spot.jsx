import clsx from "clsx";

// Spot illustrations: small flat scenes in the VGA palette (forest, emerald, orange, cream).
// Original artwork, drawn in SVG so they stay sharp and light. Decorative only (aria-hidden):
// the heading next to each one carries the meaning. Placeholder shapes only: no names or figures.
const F = "#002f1f"; // forest
const E = "#01402b"; // emerald
const O = "#ff6a00"; // orange
const P = "#ffd9bf"; // peach
const C = "#f7f4ec"; // cream
const L = "#e4e2da"; // line
const W = "#ffffff";

function Avatar({ cx, cy, r, bg = E, fg = W }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={bg} />
      <circle cx={cx} cy={cy - r * 0.2} r={r * 0.32} fill={fg} />
      <path d={`M ${cx - r * 0.6} ${cy + r * 0.7} a ${r * 0.6} ${r * 0.52} 0 0 1 ${r * 1.2} 0 Z`} fill={fg} />
    </g>
  );
}

function Tick({ cx, cy, r = 10, bg = O, fg = F, ring = W }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={bg} stroke={ring} strokeWidth={r * 0.28} />
      <path d={`M ${cx - r * 0.42} ${cy + r * 0.02} l ${r * 0.3} ${r * 0.3} l ${r * 0.56} ${r * -0.6}`} fill="none" stroke={fg} strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Spark({ x, y, s = 8, c = O }) {
  return <path d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill={c} />;
}

function Bar({ x, y, w, c = L, h = 6 }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
}

function Ground({ cx = 120, cy = 146, rx = 70 }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={6} fill={F} opacity="0.08" />;
}

const scenes = {
  // Clipboard brief with a checklist and a pen.
  brief: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="80" y="28" width="80" height="108" rx="12" fill={W} stroke={F} strokeWidth="2.5" />
      <rect x="102" y="20" width="36" height="16" rx="6" fill={F} />
      {[54, 76, 98].map((y, i) => (
        <g key={y}>
          <rect x="92" y={y - 2} width="12" height="12" rx="3.5" fill={i < 2 ? O : W} stroke={F} strokeWidth="2" />
          {i < 2 && <path d={`M ${95} ${y + 4} l 2.5 2.5 l 4.5 -5`} fill="none" stroke={F} strokeWidth="2" strokeLinecap="round" />}
          <Bar x={110} y={y + 1} w={[36, 28, 32][i]} c={i < 2 ? "#cfd6d2" : L} />
        </g>
      ))}
      <Bar x={92} y={120} w={40} c={P} />
      <g transform="rotate(32 172 92)">
        <rect x="166" y="56" width="12" height="62" rx="3" fill={O} stroke={F} strokeWidth="2" />
        <path d="M166 118 h12 l-6 12 Z" fill={F} />
        <rect x="166" y="56" width="12" height="10" rx="3" fill={F} />
      </g>
      <Spark x={58} y={42} s={9} />
      <circle cx="190" cy="40" r="4" fill={F} />
      <circle cx="52" cy="112" r="3" fill={O} />
    </>
  ),

  // Three candidates, one matched to the target audience.
  match: () => (
    <>
      <circle cx="160" cy="80" r="58" fill={C} />
      <Ground cx={130} />
      {[[62, 40], [50, 84], [66, 126]].map(([x, y], i) => (
        <path key={i} d={`M ${x + 16} ${y} C ${x + 50} ${y}, 130 80, 158 80`} fill="none" stroke={i === 1 ? O : F} strokeWidth={i === 1 ? 3 : 1.6} strokeDasharray={i === 1 ? "0" : "4 5"} opacity={i === 1 ? 1 : 0.35} />
      ))}
      <circle cx="172" cy="80" r="34" fill={W} stroke={F} strokeWidth="2.5" />
      <circle cx="172" cy="80" r="22" fill={F} />
      <circle cx="172" cy="80" r="11" fill={O} />
      <circle cx="172" cy="80" r="4" fill={W} />
      <Avatar cx={62} cy={40} r={15} bg={L} fg={W} />
      <circle cx="50" cy="84" r="20" fill={O} opacity="0.2" />
      <Avatar cx={50} cy={84} r={16} bg={F} />
      <Avatar cx={66} cy={126} r={15} bg={L} fg={W} />
      <Tick cx={64} cy={72} r={8} />
      <Spark x={206} y={34} s={8} />
    </>
  ),

  // Phone with a draft, a comment and an approval badge.
  approval: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="88" y="16" width="66" height="128" rx="14" fill={F} />
      <rect x="95" y="28" width="52" height="104" rx="7" fill={W} />
      <rect x="100" y="36" width="42" height="34" rx="5" fill={E} />
      <path d="M100 64 l12 -12 l10 9 l7 -6 l13 13 v2 h-42 Z" fill={O} opacity="0.9" />
      <circle cx="132" cy="44" r="4" fill={P} />
      <Bar x={100} y={78} w={36} c={L} />
      <Bar x={100} y={88} w={26} c={L} />
      <rect x="100" y="104" width="42" height="18" rx="9" fill={O} />
      <Bar x={110} y={110} w={22} c={F} />
      <g>
        <rect x="30" y="66" width="52" height="32" rx="10" fill={W} stroke={F} strokeWidth="2" />
        <path d="M66 98 l6 9 l2 -9" fill={W} stroke={F} strokeWidth="2" strokeLinejoin="round" />
        <rect x="64" y="96" width="12" height="3" fill={W} />
        <Bar x={38} y={75} w={34} c={L} h={5} />
        <Bar x={38} y={85} w={24} c={P} h={5} />
      </g>
      <Tick cx={160} cy={42} r={17} />
      <Spark x={196} y={102} s={9} />
      <circle cx="44" cy="40" r="4" fill={F} />
    </>
  ),

  // Report card: bars, a rising line and a magnifier.
  chart: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="36" y="26" width="160" height="108" rx="14" fill={W} stroke={F} strokeWidth="2.5" />
      <Bar x={50} y={40} w={46} c={F} h={7} />
      <Bar x={50} y={52} w={30} c={L} h={5} />
      {[22, 34, 28, 46, 58].map((h, i) => (
        <rect key={i} x={54 + i * 24} y={122 - h} width="14" height={h} rx="4" fill={i === 4 ? O : i === 3 ? E : "#9aa9a2"} />
      ))}
      <path d="M58 96 L84 84 L108 90 L134 70 L162 56" fill="none" stroke={O} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152 52 L164 54 L160 66" fill="none" stroke={O} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <line x1="192" y1="128" x2="206" y2="142" stroke={F} strokeWidth="7" strokeLinecap="round" />
        <circle cx="182" cy="116" r="18" fill={P} stroke={F} strokeWidth="4" />
        <path d="M174 118 l5 -6 l5 4 l6 -8" fill="none" stroke={F} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Spark x={206} y={30} s={8} />
    </>
  ),

  // Wallet with naira coins.
  payout: () => (
    <>
      <circle cx="120" cy="84" r="62" fill={C} />
      <Ground />
      {[[96, 34, 15, 0], [128, 20, 12, 1], [154, 40, 10, 2]].map(([x, y, r, i]) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={O} stroke={F} strokeWidth="2.2" />
          <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * 1.1} fontWeight="800" fill={F} fontFamily="ui-sans-serif, system-ui">₦</text>
        </g>
      ))}
      <path d="M72 30 v-8 M66 26 h12" stroke={F} strokeWidth="2" strokeLinecap="round" />
      <rect x="58" y="56" width="120" height="80" rx="14" fill={F} />
      <path d="M58 70 a14 14 0 0 1 14 -14 h86 l8 14 Z" fill={E} />
      <rect x="140" y="84" width="46" height="28" rx="10" fill={O} stroke={F} strokeWidth="2.5" />
      <circle cx="156" cy="98" r="5" fill={F} />
      <Bar x={72} y={116} w={40} c={E} h={6} />
      <Tick cx={70} cy={58} r={12} />
      <Spark x={200} y={70} s={8} />
    </>
  ),

  // Shield and ID card: verification.
  shield: () => (
    <>
      <circle cx="132" cy="80" r="60" fill={C} />
      <Ground />
      <path d="M140 18 L190 36 V78 C190 108 168 128 140 140 C112 128 90 108 90 78 V36 Z" fill={F} />
      <path d="M140 32 L178 46 V78 C178 100 162 116 140 126 C118 116 102 100 102 78 V46 Z" fill={E} />
      <path d="M124 78 l11 11 l22 -24" fill="none" stroke={O} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <rect x="34" y="88" width="76" height="48" rx="8" fill={W} stroke={F} strokeWidth="2.5" />
        <Avatar cx={54} cy={112} r={12} bg={P} fg={F} />
        <Bar x={72} y={102} w={28} c={F} h={5} />
        <Bar x={72} y={112} w={22} c={L} h={5} />
        <Bar x={72} y={122} w={26} c={L} h={5} />
      </g>
      <Spark x={52} y={44} s={9} />
      <circle cx="206" cy="112" r="4" fill={O} />
    </>
  ),

  // Megaphone with reactions: the campaign goes live.
  megaphone: () => (
    <>
      <circle cx="116" cy="82" r="62" fill={C} />
      <Ground />
      <rect x="54" y="66" width="24" height="38" rx="6" fill={F} />
      <path d="M78 66 L150 34 V136 L78 104 Z" fill={O} stroke={F} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="146" y="30" width="12" height="110" rx="6" fill={F} />
      <path d="M84 104 l10 30 h16 l-8 -24" fill={E} />
      {[16, 30].map((d) => (
        <path key={d} d={`M ${166 + d * 0.4} ${60 - d * 0.6} Q ${178 + d} 85 ${166 + d * 0.4} ${110 + d * 0.6}`} fill="none" stroke={F} strokeWidth="2.5" strokeLinecap="round" opacity={d === 16 ? 1 : 0.4} />
      ))}
      <g transform="translate(198 26)">
        <circle r="14" fill={W} stroke={F} strokeWidth="2" />
        <path d="M0 6 C-10 -1 -6 -9 0 -4 C6 -9 10 -1 0 6 Z" fill={O} />
      </g>
      <g transform="translate(204 128)">
        <circle r="13" fill={F} />
        <path d="M-4 -6 L7 0 L-4 6 Z" fill={O} />
      </g>
      <Spark x={44} y={38} s={8} />
    </>
  ),

  // A group of people: audience, community, enterprise teams.
  users: () => (
    <>
      <circle cx="120" cy="82" r="62" fill={C} />
      <Ground rx={80} />
      <Avatar cx={78} cy={92} r={30} bg={E} />
      <Avatar cx={162} cy={92} r={30} bg={O} fg={F} />
      <circle cx="120" cy="80" r="38" fill={W} />
      <Avatar cx={120} cy={80} r={34} bg={F} />
      <g>
        <rect x="150" y="22" width="54" height="30" rx="10" fill={W} stroke={F} strokeWidth="2" />
        <path d="M160 52 l-4 10 l12 -10" fill={W} stroke={F} strokeWidth="2" strokeLinejoin="round" />
        <rect x="158" y="49" width="12" height="4" fill={W} />
        <circle cx="166" cy="37" r="3.5" fill={O} />
        <circle cx="177" cy="37" r="3.5" fill={O} />
        <circle cx="188" cy="37" r="3.5" fill={O} />
      </g>
      <Spark x={44} y={40} s={9} />
    </>
  ),

  // Calendar with scheduled days and a clock.
  calendar: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="56" y="28" width="128" height="108" rx="14" fill={W} stroke={F} strokeWidth="2.5" />
      <path d="M56 42 a14 14 0 0 1 14 -14 h100 a14 14 0 0 1 14 14 v12 h-128 Z" fill={F} />
      <rect x="80" y="20" width="8" height="18" rx="4" fill={O} />
      <rect x="152" y="20" width="8" height="18" rx="4" fill={O} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 68 + (i % 4) * 28;
        const y = 64 + Math.floor(i / 4) * 22;
        const fill = [1, 6].includes(i) ? O : i === 9 ? F : C;
        return <rect key={i} x={x} y={y} width="20" height="14" rx="4" fill={fill} />;
      })}
      <path d="M124 106 l3 3 l6 -6" fill="none" stroke={O} strokeWidth="2" strokeLinecap="round" />
      <g>
        <circle cx="188" cy="118" r="22" fill={P} stroke={F} strokeWidth="2.5" />
        <path d="M188 104 V118 L198 124" fill="none" stroke={F} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Spark x={40} y={50} s={8} />
    </>
  ),

  // Invoice with a zigzag edge and an approval stamp.
  receipt: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <path d="M78 20 H162 V132 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6 l-7 -6 l-7 6 Z" fill={W} stroke={F} strokeWidth="2.5" strokeLinejoin="round" />
      <Bar x={90} y={34} w={40} c={F} h={7} />
      {[54, 68, 82].map((y, i) => (
        <g key={y}>
          <Bar x={90} y={y} w={[34, 28, 38][i]} c={L} h={5} />
          <Bar x={136} y={y} w={14} c={L} h={5} />
        </g>
      ))}
      <line x1="90" y1="98" x2="150" y2="98" stroke={F} strokeWidth="1.5" strokeDasharray="3 4" />
      <Bar x={90} y={106} w={22} c={F} h={6} />
      <Bar x={130} y={106} w={20} c={O} h={6} />
      <g transform="rotate(-14 176 104)">
        <circle cx="176" cy="104" r="24" fill="none" stroke={O} strokeWidth="3" />
        <circle cx="176" cy="104" r="18" fill={O} opacity="0.15" />
        <path d="M166 104 l7 7 l13 -14" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Spark x={54} y={46} s={9} />
      <circle cx="58" cy="118" r="4" fill={F} />
    </>
  ),

  // Loop arrows around a trend: review and optimise.
  refresh: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <path d="M120 24 A56 56 0 0 1 172 100" fill="none" stroke={O} strokeWidth="8" strokeLinecap="round" />
      <path d="M160 98 L174 104 L180 90" fill="none" stroke={O} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 136 A56 56 0 0 1 68 60" fill="none" stroke={F} strokeWidth="8" strokeLinecap="round" />
      <path d="M80 62 L66 56 L60 70" fill="none" stroke={F} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="92" y="56" width="56" height="48" rx="10" fill={W} stroke={F} strokeWidth="2.5" />
      <path d="M100 92 L112 82 L122 88 L140 68" fill="none" stroke={O} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="140" cy="68" r="4" fill={F} />
      <Spark x={196} y={40} s={8} />
      <circle cx="40" cy="110" r="4" fill={O} />
    </>
  ),

  // Browser window with a tracked link and a click.
  link: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="34" y="28" width="164" height="104" rx="12" fill={W} stroke={F} strokeWidth="2.5" />
      <path d="M34 40 a12 12 0 0 1 12 -12 h140 a12 12 0 0 1 12 12 v6 h-164 Z" fill={F} />
      {[46, 56, 66].map((x, i) => <circle key={x} cx={x} cy="37" r="3" fill={i === 0 ? O : "#4d6b5f"} />)}
      <rect x="48" y="56" width="136" height="20" rx="10" fill={C} />
      <g transform="translate(60 66)">
        <rect x="-6" y="-4" width="12" height="8" rx="4" fill="none" stroke={O} strokeWidth="2.5" />
        <rect x="2" y="-4" width="12" height="8" rx="4" fill="none" stroke={F} strokeWidth="2.5" />
      </g>
      <Bar x={82} y={63} w={70} c={L} h={6} />
      <rect x="48" y="90" width="64" height="28" rx="14" fill={O} />
      <Bar x={62} y={101} w={36} c={F} h={6} />
      <circle cx="104" cy="114" r="16" fill={O} opacity="0.18" />
      <circle cx="104" cy="114" r="9" fill={O} opacity="0.3" />
      <path d="M102 108 L102 132 L108 126 L113 136 L118 133 L113 124 L121 123 Z" fill={W} stroke={F} strokeWidth="2.2" strokeLinejoin="round" />
      <Bar x={128} y={94} w={52} c={L} h={6} />
      <Bar x={128} y={106} w={38} c={L} h={6} />
      <Spark x={214} y={30} s={8} />
    </>
  ),

  // Storefront: brands.
  building: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground rx={84} />
      <rect x="62" y="56" width="116" height="84" rx="4" fill={W} stroke={F} strokeWidth="2.5" />
      <path d="M54 56 L66 30 H174 L186 56 Z" fill={F} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M ${54 + i * 22} 56 h22 v6 a11 11 0 0 1 -22 0 Z`} fill={i % 2 ? W : O} stroke={F} strokeWidth="2" />
      ))}
      <rect x="76" y="84" width="36" height="28" rx="4" fill={P} stroke={F} strokeWidth="2" />
      <rect x="128" y="84" width="36" height="56" rx="4" fill={E} />
      <circle cx="156" cy="114" r="2.5" fill={O} />
      <Bar x={82} y={94} w={24} c={O} h={5} />
      <line x1="196" y1="140" x2="196" y2="22" stroke={F} strokeWidth="2.5" />
      <path d="M196 22 h22 l-6 8 l6 8 h-22 Z" fill={O} />
      <Spark x={40} y={36} s={9} />
    </>
  ),

  // Stacked layers: agencies and handovers.
  layers: () => (
    <>
      <circle cx="120" cy="82" r="62" fill={C} />
      <Ground />
      <rect x="72" y="48" width="104" height="76" rx="12" fill={E} transform="rotate(-10 124 86)" />
      <rect x="66" y="42" width="104" height="76" rx="12" fill={O} transform="rotate(-4 118 80)" />
      <rect x="60" y="38" width="108" height="80" rx="12" fill={W} stroke={F} strokeWidth="2.5" />
      <Avatar cx={80} cy={58} r={11} bg={F} />
      <Bar x={98} y={52} w={40} c={F} h={6} />
      <Bar x={98} y={62} w={28} c={L} h={5} />
      <Bar x={72} y={82} w={84} c={L} h={6} />
      <Bar x={72} y={94} w={64} c={L} h={6} />
      <rect x="72" y="104" width="34" height="8" rx="4" fill={O} />
      <g transform="translate(186 118)">
        <circle r="18" fill={F} />
        <path d="M-8 0 h14 M2 -6 l6 6 l-6 6" fill="none" stroke={O} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Spark x={196} y={40} s={9} />
      <circle cx="44" cy="120" r="4" fill={F} />
    </>
  ),

  // Ring light and phone: creators.
  camera: () => (
    <>
      <circle cx="120" cy="78" r="62" fill={C} />
      <Ground />
      <line x1="120" y1="104" x2="120" y2="136" stroke={F} strokeWidth="4" />
      <path d="M120 128 L98 144 M120 128 L142 144" stroke={F} strokeWidth="4" strokeLinecap="round" />
      <circle cx="120" cy="64" r="44" fill="none" stroke={O} strokeWidth="11" />
      <circle cx="120" cy="64" r="44" fill="none" stroke={W} strokeWidth="2" strokeDasharray="2 10" opacity="0.8" />
      <rect x="104" y="34" width="32" height="58" rx="7" fill={F} />
      <rect x="108" y="40" width="24" height="44" rx="4" fill={E} />
      <Avatar cx={120} cy={60} r={10} bg={E} fg={P} />
      <circle cx="120" cy="78" r="3" fill="#ff3b30" />
      <g transform="translate(190 40)">
        <rect x="-16" y="-12" width="32" height="24" rx="8" fill={W} stroke={F} strokeWidth="2" />
        <path d="M0 6 C-9 0 -5 -7 0 -3 C5 -7 9 0 0 6 Z" fill={O} />
      </g>
      <Spark x={48} y={36} s={9} />
      <Spark x={198} y={104} s={6} c={F} />
    </>
  ),

  // Magnifier over profile cards: research and review.
  search: () => (
    <>
      <circle cx="116" cy="80" r="62" fill={C} />
      <Ground />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${44 + i * 10} ${30 + i * 26})`}>
          <rect width="112" height="34" rx="9" fill={W} stroke={F} strokeWidth="2" />
          <Avatar cx={18} cy={17} r={10} bg={i === 1 ? O : E} fg={i === 1 ? F : W} />
          <Bar x={36} y={10} w={i === 1 ? 52 : 44} c={i === 1 ? F : L} h={5} />
          <Bar x={36} y={20} w={30} c={L} h={5} />
        </g>
      ))}
      <line x1="186" y1="110" x2="206" y2="132" stroke={F} strokeWidth="9" strokeLinecap="round" />
      <circle cx="166" cy="88" r="28" fill={W} fillOpacity="0.55" stroke={F} strokeWidth="5" />
      <path d="M152 80 a16 16 0 0 1 12 -8" fill="none" stroke={W} strokeWidth="4" strokeLinecap="round" />
      <Tick cx={186} cy={62} r={10} />
      <Spark x={206} y={30} s={8} />
    </>
  ),

  // Signed agreement with a seal.
  sign: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <rect x="66" y="22" width="96" height="116" rx="10" fill={W} stroke={F} strokeWidth="2.5" />
      <Bar x={78} y={36} w={50} c={F} h={7} />
      {[52, 62, 72, 82].map((y, i) => <Bar key={y} x={78} y={y} w={[70, 62, 66, 44][i]} c={L} h={5} />)}
      <path d="M78 116 c8 -14 12 4 18 -4 s8 -10 12 2 s10 -4 14 -2" fill="none" stroke={F} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="78" y1="124" x2="132" y2="124" stroke={F} strokeWidth="1.5" opacity="0.3" />
      <g>
        <path d="M150 118 l-8 24 l12 -6 l6 12 l6 -26 Z" fill={E} />
        <circle cx="160" cy="110" r="20" fill={O} stroke={F} strokeWidth="2.5" />
        <circle cx="160" cy="110" r="12" fill="none" stroke={F} strokeWidth="2" strokeDasharray="3 3" />
      </g>
      <Spark x={50} y={44} s={9} />
      <Spark x={196} y={52} s={6} c={F} />
    </>
  ),

  // Eye with reach waves: visibility and reporting limits.
  eye: () => (
    <>
      <circle cx="120" cy="80" r="62" fill={C} />
      <Ground />
      <path d="M44 80 C72 36 168 36 196 80 C168 124 72 124 44 80 Z" fill={W} stroke={F} strokeWidth="2.5" />
      <circle cx="120" cy="80" r="26" fill={F} />
      <circle cx="120" cy="80" r="13" fill={O} />
      <circle cx="128" cy="72" r="5" fill={W} />
      {[34, 48].map((r) => (
        <path key={r} d={`M ${120 - r * 2} ${80 - r * 1.3} Q 120 ${80 - r * 2.6} ${120 + r * 2} ${80 - r * 1.3}`} fill="none" stroke={O} strokeWidth="2" strokeDasharray="4 6" opacity={r === 34 ? 0.7 : 0.35} />
      ))}
      <Tick cx={186} cy={118} r={12} />
      <Spark x={46} y={124} s={7} c={F} />
    </>
  ),
};

export const spotNames = Object.keys(scenes);

export default function Spot({ name, className }) {
  const Scene = scenes[name];
  if (!Scene) return null;
  return (
    <svg viewBox="0 0 240 160" fill="none" className={clsx("h-auto w-full", className)} aria-hidden="true" focusable="false">
      <Scene />
    </svg>
  );
}
