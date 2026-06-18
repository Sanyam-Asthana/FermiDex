import { capitalize, TYPE_COLORS } from '../utils/typeColors';

const ALL_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
  'dragon', 'dark', 'steel', 'fairy',
];

const TYPE_CHART: Record<string, Record<string, number>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

function getCellValue(atk: string, def: string): number {
  return TYPE_CHART[atk]?.[def] ?? 1;
}

function getCellStyle(val: number): string {
  if (val === 0) return 'bg-gray-900 text-gray-600';
  if (val === 0.25) return 'bg-green-900/50 text-green-400';
  if (val === 0.5) return 'bg-green-800/40 text-green-500';
  if (val === 1) return 'bg-gray-800/20 text-gray-600';
  if (val === 2) return 'bg-red-900/50 text-red-400';
  if (val === 4) return 'bg-red-800 text-red-200 font-bold';
  return '';
}

function getCellLabel(val: number): string {
  if (val === 0) return '0';
  if (val === 0.25) return '¼';
  if (val === 0.5) return '½';
  if (val === 1) return '1';
  if (val === 2) return '2';
  if (val === 4) return '4';
  return String(val);
}

export default function TypesPage() {
  return (
    <div className="min-h-screen bg-gray-950 pb-20">
      <div className="bg-gradient-to-b from-violet-900/30 to-gray-950 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-2">
            Type <span className="text-violet-400">Chart</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Full offensive effectiveness table — rows attack, columns defend
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        {/* Legend */}
        <div className="glass rounded-2xl p-4 flex gap-4 flex-wrap items-center justify-center text-sm">
          {[
            { val: '0', label: 'No effect', cls: 'bg-gray-900 text-gray-400 border border-gray-700' },
            { val: '½', label: 'Not very effective', cls: 'bg-green-900/50 text-green-400 border border-green-800' },
            { val: '1', label: 'Normal', cls: 'bg-gray-700 text-gray-300' },
            { val: '2', label: 'Super effective', cls: 'bg-red-900/50 text-red-400 border border-red-800' },
          ].map((item) => (
            <div key={item.val} className="flex items-center gap-2">
              <span className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs ${item.cls}`}>
                {item.val}
              </span>
              <span className="text-gray-400">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-gray-900 border-b border-r border-gray-700 px-2 py-3 text-gray-400 text-left min-w-20">
                    ATK ↓ DEF →
                  </th>
                  {ALL_TYPES.map((def) => (
                    <th
                      key={def}
                      className="border-b border-gray-800 px-1 py-2 min-w-10"
                    >
                      <div
                        className="w-8 h-8 rounded-full mx-auto flex items-center justify-center text-white font-bold text-xs"
                        style={{ backgroundColor: TYPE_COLORS[def] ?? '#999', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                        title={capitalize(def)}
                      >
                        {def.slice(0, 2).toUpperCase()}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_TYPES.map((atk) => (
                  <tr key={atk} className="hover:bg-gray-800/20">
                    <td className="sticky left-0 bg-gray-900/95 border-r border-gray-700 px-2 py-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex-shrink-0"
                          style={{ backgroundColor: TYPE_COLORS[atk] ?? '#999' }}
                        />
                        <span className="text-gray-300 font-medium">{capitalize(atk)}</span>
                      </div>
                    </td>
                    {ALL_TYPES.map((def) => {
                      const val = getCellValue(atk, def);
                      return (
                        <td
                          key={def}
                          className={`text-center px-1 py-1.5 border-b border-gray-900 font-semibold ${getCellStyle(val)}`}
                          title={`${capitalize(atk)} → ${capitalize(def)}: ${val}×`}
                        >
                          {val !== 1 ? getCellLabel(val) : ''}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Type cards */}
        <h2 className="text-2xl font-bold text-white">Type Summaries</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_TYPES.map((type) => {
            const strongAgainst = ALL_TYPES.filter((d) => (TYPE_CHART[type]?.[d] ?? 1) === 2);
            const weakAgainst = ALL_TYPES.filter((d) => (TYPE_CHART[type]?.[d] ?? 1) === 0.5);
            const immuneTo = ALL_TYPES.filter((d) => (TYPE_CHART[type]?.[d] ?? 1) === 0);
            const weakTo = ALL_TYPES.filter((a) => (TYPE_CHART[a]?.[type] ?? 1) === 2);
            const resistedBy = ALL_TYPES.filter((a) => (TYPE_CHART[a]?.[type] ?? 1) === 0.5);
            const immuneFrom = ALL_TYPES.filter((a) => (TYPE_CHART[a]?.[type] ?? 1) === 0);

            return (
              <div
                key={type}
                className="glass rounded-2xl overflow-hidden"
              >
                <div
                  className="px-4 py-3 font-bold text-white text-lg capitalize"
                  style={{ backgroundColor: `${TYPE_COLORS[type]}40`, borderBottom: `2px solid ${TYPE_COLORS[type]}` }}
                >
                  {capitalize(type)}
                </div>
                <div className="p-4 space-y-2 text-xs">
                  <TypeRow label="⚔ Strong vs" types={strongAgainst} />
                  <TypeRow label="↓ Weak vs" types={weakAgainst} dim />
                  {immuneTo.length > 0 && <TypeRow label="✗ No effect" types={immuneTo} muted />}
                  <div className="border-t border-gray-700 my-2 pt-2">
                    <TypeRow label="🛡 Weak to" types={weakTo} danger />
                    <TypeRow label="↑ Resists" types={resistedBy} good />
                    {immuneFrom.length > 0 && <TypeRow label="✓ Immune to" types={immuneFrom} good />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TypeRow({
  label,
  types,
  dim,
  muted,
  danger,
  good,
}: {
  label: string;
  types: string[];
  dim?: boolean;
  muted?: boolean;
  danger?: boolean;
  good?: boolean;
}) {
  if (types.length === 0) return null;
  return (
    <div className="flex items-start gap-2">
      <span
        className={`w-24 flex-shrink-0 font-semibold ${
          danger ? 'text-red-400' : good ? 'text-green-400' : muted ? 'text-gray-500' : dim ? 'text-gray-500' : 'text-gray-300'
        }`}
      >
        {label}
      </span>
      <div className="flex gap-1 flex-wrap">
        {types.map((t) => (
          <span
            key={t}
            className={`type-${t} px-1.5 py-0.5 rounded text-white font-semibold capitalize`}
            style={{ textShadow: '0 1px 1px rgba(0,0,0,0.4)', fontSize: '0.65rem' }}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
