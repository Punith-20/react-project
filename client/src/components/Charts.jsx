export function AreaTrendChart({ data = [], height = 210 }) {
  if (!data.length) return null;
  const maxVal = Math.max(...data.map((d) => d.avgPrice), 100);
  const minVal = Math.min(...data.map((d) => d.avgPrice), 0);
  const width = 560;
  const padX = 28;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(data.length - 1, 1)) * innerW;
    const norm = (d.avgPrice - minVal) / Math.max(maxVal - minVal, 1);
    const y = padY + (1 - norm) * innerH;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${
    height - padY
  } Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id="emeraldArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padY + t * innerH;
          return (
            <line
              key={idx}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}
        <path d={areaPath} fill="url(#emeraldArea)" />
        <path d={linePath} fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
        {points.map((p) => (
          <g key={p.month}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#047857" strokeWidth="2.5" />
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-400 text-[11px]"
            >
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const DONUT_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6'];

export function DonutDistributionChart({ items = [], centerLabel = '100%' }) {
  const total = items.reduce((acc, item) => acc + item.count, 0) || 1;
  let cumulative = 0;

  const segments = items.map((item, idx) => {
    const pct = (item.count / total) * 100;
    const start = cumulative;
    cumulative += pct;
    return {
      ...item,
      pct,
      start,
      color: DONUT_COLORS[idx % DONUT_COLORS.length]
    };
  });

  const gradientStops = segments
    .map((s) => `${s.color} ${s.start.toFixed(1)}% ${(s.start + s.pct).toFixed(1)}%`)
    .join(', ');

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="w-36 h-36 rounded-full flex items-center justify-center relative"
        style={{
          background: segments.length ? `conic-gradient(${gradientStops})` : '#e2e8f0'
        }}
      >
        <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center shadow-inner">
          <span className="text-lg font-bold text-slate-900">{centerLabel}</span>
          <span className="text-[11px] text-slate-500">Portfolio</span>
        </div>
      </div>

      <div className="w-full space-y-2">
        {segments.map((s) => (
          <div key={s.type} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-slate-700 font-medium">{s.type}</span>
            </div>
            <span className="font-semibold text-slate-900">
              {s.count} ({Math.round(s.pct)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
