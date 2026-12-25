import "./list-loader.css";

/** Containers dropping into a stack, per the "Tải danh sách" mockup. Back row first, then the top one. */
const boxes = [
  { x: 5, y: 31, color: "#143161" },
  { x: 36, y: 31, color: "#0B5CAB" },
  { x: 5, y: 14.5, color: "#23648C" },
  { x: 36, y: 14.5, color: "#5C8AC6" },
];

export function ListLoader({ label }: { label: string }) {
  return (
    <div role="status" className="list-loader">
      <svg width="40" height="30" viewBox="0 0 69 52" fill="none" aria-hidden="true">
        {boxes.map(({ x, y }) => <rect key={`${x}-${y}`} x={x} y={y} width="28" height="15" rx="1.4" fill="#E6EDF6" />)}
        <path d="M1 48.5H68" stroke="#A9BCD6" strokeWidth="1.8" strokeLinecap="round" />
        {boxes.map(({ x, y, color }, i) => (
          <g key={color} className={`list-box list-box-${i + 1}`}>
            <rect x={x} y={y} width="28" height="15" rx="1.4" fill={color} />
            <path d={`M${x + 8} ${y + 3.6}v7.8M${x + 14} ${y + 3.6}v7.8M${x + 20} ${y + 3.6}v7.8`} stroke="#fff" strokeOpacity=".42" strokeWidth="1.9" strokeLinecap="round" />
            <path d={`M${x + 2.4} ${y + 1}v13M${x + 25.6} ${y + 1}v13`} stroke="#fff" strokeOpacity=".22" strokeWidth=".9" />
          </g>
        ))}
      </svg>
      {label}
    </div>
  );
}
