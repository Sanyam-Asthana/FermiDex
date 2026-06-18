import { STAT_COLORS, STAT_LABELS } from '../utils/typeColors';

interface Props {
  statName: string;
  value: number;
  max?: number;
}

export default function StatBar({ statName, value, max = 255 }: Props) {
  const pct = Math.min((value / max) * 100, 100);
  const color = STAT_COLORS[statName] ?? '#9DB7F5';
  const label = STAT_LABELS[statName] ?? statName;

  const getValueColor = (v: number) => {
    if (v >= 150) return '#00E676';
    if (v >= 100) return '#69F0AE';
    if (v >= 70) return '#FFEE58';
    if (v >= 50) return '#FFA726';
    return '#EF5350';
  };

  return (
    <div className="flex items-center gap-3">
      <div className="w-10 text-right text-xs font-bold text-gray-400 uppercase tracking-wide">
        {label}
      </div>
      <div className="w-8 text-right text-sm font-bold" style={{ color: getValueColor(value) }}>
        {value}
      </div>
      <div className="flex-1 bg-gray-800 rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full rounded-full stat-bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
