// Decorative SVG dartboard used in page headers. Pure markup, no client JS.
const NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

function sector(r1: number, r2: number, a1: number, a2: number) {
  const p = (r: number, a: number) => {
    const rad = (a * Math.PI) / 180;
    return `${(r * Math.cos(rad)).toFixed(2)} ${(r * Math.sin(rad)).toFixed(2)}`;
  };
  return `M${p(r1, a1)} L${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)}Z`;
}

export default function Dartboard({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-125 -125 250 250" className={className} aria-hidden="true">
      <circle r="124" fill="#11151B" stroke="#303A46" strokeWidth="2" />
      {NUMBERS.map((n, i) => {
        const a1 = -99 + i * 18;
        const a2 = a1 + 18;
        const even = i % 2 === 0;
        const single = even ? '#1C232D' : '#E9E3D2';
        const ring = even ? '#F2B93B' : '#13845B';
        const mid = ((a1 + 9) * Math.PI) / 180;
        return (
          <g key={n}>
            <path d={sector(9.4, 58, a1, a2)} fill={single} />
            <path d={sector(58, 63, a1, a2)} fill={ring} />
            <path d={sector(63, 95, a1, a2)} fill={single} />
            <path d={sector(95, 100, a1, a2)} fill={ring} />
            <text
              x={(112 * Math.cos(mid)).toFixed(2)}
              y={(112 * Math.sin(mid)).toFixed(2)}
              fill="#d1d5db"
              fontSize="11"
              fontWeight="700"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="Inter, Arial, sans-serif"
            >
              {n}
            </text>
          </g>
        );
      })}
      <circle r="9.4" fill="#13845B" />
      <circle r="3.7" fill="#F2B93B" />
      <circle r="100" fill="none" stroke="#9ca3af" strokeOpacity="0.4" strokeWidth="0.6" />
    </svg>
  );
}
