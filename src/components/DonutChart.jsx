export default function DonutChart({ pct, size = 80, color = '#1db89a', bg = '#eee', label }) {
  const r = 32, cx = 40, cy = 40, circ = 2 * Math.PI * r
  const dash = circ * (pct / 100), gap = circ - dash
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 80 80" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={bg} strokeWidth="10" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${gap}`} strokeLinecap="round" />
      </svg>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[13px] font-black text-navy">
        {label}
      </div>
    </div>
  )
}
