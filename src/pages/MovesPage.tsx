import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchMoveList, getPokemonId } from '../api/pokeapi';
import { capitalize, DAMAGE_CLASS_COLORS } from '../utils/typeColors';
import TypeBadge from '../components/TypeBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const ALL_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
  'dragon', 'dark', 'steel', 'fairy',
];

interface MoveRow {
  id: number;
  name: string;
  type: string;
  damageClass: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  shortEffect: string;
}

const moveCache = new Map<number, MoveRow>();

export default function MovesPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const [moves, setMoves] = useState<Map<number, MoveRow>>(new Map());
  const [loadedCount, setLoadedCount] = useState(0);
  const fetchingRef = useRef(false);

  const { data: moveList, isLoading } = useQuery({
    queryKey: ['move-list'],
    queryFn: () => fetchMoveList(937),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (!moveList || fetchingRef.current) return;
    fetchingRef.current = true;

    const fetchBatch = async () => {
      const BATCH = 30;
      for (let i = 0; i < moveList.length; i += BATCH) {
        const batch = moveList.slice(i, i + BATCH);
        await Promise.all(
          batch.map(async (item) => {
            const id = getPokemonId(item.url);
            if (moveCache.has(id)) {
              setMoves((prev) => {
                const next = new Map(prev);
                next.set(id, moveCache.get(id)!);
                return next;
              });
              setLoadedCount((c) => c + 1);
              return;
            }
            try {
              const res = await fetch(`https://pokeapi.co/api/v2/move/${id}`);
              const data = await res.json();
              const shortEffect =
                data.effect_entries?.find((e: { language: { name: string }; short_effect: string }) => e.language.name === 'en')?.short_effect ?? '';
              const row: MoveRow = {
                id,
                name: data.name,
                type: data.type?.name ?? 'normal',
                damageClass: data.damage_class?.name ?? 'status',
                power: data.power,
                accuracy: data.accuracy,
                pp: data.pp,
                priority: data.priority ?? 0,
                shortEffect: shortEffect.replace(/\$effect_chance/g, data.effect_chance ?? '?'),
              };
              moveCache.set(id, row);
              setMoves((prev) => {
                const next = new Map(prev);
                next.set(id, row);
                return next;
              });
              setLoadedCount((c) => c + 1);
            } catch {
              // skip
            }
          })
        );
      }
    };

    fetchBatch();
  }, [moveList]);

  const filtered = useMemo(() => {
    let items = Array.from(moves.values());

    if (typeFilter) items = items.filter((m) => m.type === typeFilter);
    if (classFilter) items = items.filter((m) => m.damageClass === classFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((m) => m.name.includes(q) || String(m.id).includes(q));
    }

    return items.sort((a, b) => a.id - b.id);
  }, [moves, typeFilter, classFilter, search]);

  const progress = moveList ? Math.round((loadedCount / moveList.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-950 pb-20">
      <div className="bg-gradient-to-b from-blue-900/30 to-gray-950 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-2">
            Move <span className="text-blue-400">Database</span>
          </h1>
          <p className="text-gray-400 text-lg">Complete data for all 937 Pokémon moves</p>
          {progress < 100 && (
            <div className="mt-4 max-w-xs mx-auto">
              <div className="text-xs text-gray-500 mb-1">Loading move data... {progress}%</div>
              <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="glass rounded-2xl p-4 mb-6 space-y-4">
          <div className="flex gap-3 flex-wrap">
            <input
              type="text"
              placeholder="Search moves..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-64 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <div className="flex gap-2">
              {['physical', 'special', 'status'].map((cls) => (
                <button
                  key={cls}
                  onClick={() => setClassFilter(cls === classFilter ? null : cls)}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors border ${
                    classFilter === cls
                      ? 'bg-gray-700 text-white border-gray-500'
                      : 'bg-gray-900 text-gray-400 border-gray-700 hover:text-white'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5"
                    style={{ backgroundColor: DAMAGE_CLASS_COLORS[cls] ?? '#999' }}
                  />
                  {capitalize(cls)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setTypeFilter(null)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                typeFilter === null ? 'bg-gray-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              All Types
            </button>
            {ALL_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t === typeFilter ? null : t)}
                className={`type-${t} px-3 py-1 rounded-full text-xs font-semibold text-white transition-opacity shadow-sm ${
                  typeFilter && typeFilter !== t ? 'opacity-40' : 'opacity-100'
                }`}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
              >
                {capitalize(t)}
              </button>
            ))}
          </div>
        </div>

        <div className="text-gray-500 text-sm mb-4">{filtered.length} moves</div>

        {isLoading ? (
          <LoadingSpinner message="Fetching move list..." />
        ) : (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400">
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Type</th>
                    <th className="px-4 py-3 text-left">Class</th>
                    <th className="px-4 py-3 text-right">Power</th>
                    <th className="px-4 py-3 text-right">Acc</th>
                    <th className="px-4 py-3 text-right">PP</th>
                    <th className="px-4 py-3 text-right">Pri</th>
                    <th className="px-4 py-3 text-left">Effect</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr
                      key={m.id}
                      className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-4 py-2 text-gray-600 font-mono text-xs">{m.id}</td>
                      <td className="px-4 py-2">
                        <Link
                          to={`/moves/${m.name}`}
                          className="text-blue-400 hover:text-blue-300 hover:underline font-semibold capitalize"
                        >
                          {capitalize(m.name)}
                        </Link>
                      </td>
                      <td className="px-4 py-2">
                        <TypeBadge type={m.type} size="sm" />
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className="px-2 py-0.5 rounded text-xs font-medium capitalize"
                          style={{
                            backgroundColor: `${DAMAGE_CLASS_COLORS[m.damageClass]}20`,
                            color: DAMAGE_CLASS_COLORS[m.damageClass],
                            border: `1px solid ${DAMAGE_CLASS_COLORS[m.damageClass]}40`,
                          }}
                        >
                          {m.damageClass}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right font-semibold text-white">
                        {m.power ?? '—'}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-300">
                        {m.accuracy ? `${m.accuracy}%` : '—'}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-300">
                        {m.pp ?? '—'}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <span className={m.priority > 0 ? 'text-green-400' : m.priority < 0 ? 'text-red-400' : 'text-gray-500'}>
                          {m.priority > 0 ? `+${m.priority}` : m.priority}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-400 text-xs max-w-xs">
                        <div className="line-clamp-2">{m.shortEffect}</div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && loadedCount > 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                        No moves match your filters.
                      </td>
                    </tr>
                  )}
                  {loadedCount === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                        Loading move data...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
