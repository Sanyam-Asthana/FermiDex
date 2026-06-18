import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchMove, getPokemonId } from '../api/pokeapi';
import LoadingSpinner from '../components/LoadingSpinner';
import TypeBadge from '../components/TypeBadge';
import { capitalize, DAMAGE_CLASS_COLORS, GAME_LABELS } from '../utils/typeColors';

export default function MoveDetailPage() {
  const { name } = useParams<{ name: string }>();

  const { data: move, isLoading, error } = useQuery({
    queryKey: ['move', name],
    queryFn: () => fetchMove(name!),
    staleTime: Infinity,
    enabled: !!name,
  });

  if (isLoading) return <LoadingSpinner message={`Loading move ${name}...`} />;
  if (error || !move) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 text-xl">Move not found.</p>
        <Link to="/moves" className="text-blue-400 mt-4 inline-block hover:underline">← Back to Moves</Link>
      </div>
    );
  }

  const enEffect = move.effect_entries.find((e) => e.language.name === 'en');
  const enName = move.names.find((n) => n.language.name === 'en')?.name ?? capitalize(move.name);
  const damageClassColor = DAMAGE_CLASS_COLORS[move.damage_class?.name ?? 'status'] ?? '#9E9E9E';

  const flavorByGame = move.flavor_text_entries.filter((e) => e.language.name === 'en');

  return (
    <div className="min-h-screen bg-gray-950 pb-20 fade-in">
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <Link to="/moves" className="text-gray-400 hover:text-white text-sm flex items-center gap-1 mb-4 w-fit">
          ← Move Database
        </Link>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-b from-blue-900/20 to-gray-950 py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start gap-6 flex-wrap">
            <div className="flex-1">
              <div className="text-gray-500 font-mono text-sm mb-1">Move #{move.id}</div>
              <h1 className="text-4xl font-black text-white mb-3">{enName}</h1>
              <div className="flex gap-3 flex-wrap mb-4">
                <TypeBadge type={move.type?.name ?? 'normal'} size="lg" />
                <span
                  className="px-4 py-1.5 rounded-full text-sm font-semibold capitalize"
                  style={{
                    backgroundColor: `${damageClassColor}20`,
                    color: damageClassColor,
                    border: `1px solid ${damageClassColor}40`,
                  }}
                >
                  {move.damage_class?.name ?? 'status'}
                </span>
              </div>
              {enEffect && (
                <div className="glass rounded-xl p-4">
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {enEffect.effect.replace(/\$effect_chance/g, String(move.effect_chance ?? '?'))}
                  </p>
                </div>
              )}
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3 min-w-56">
              <StatCard label="Power" value={move.power != null ? String(move.power) : '—'} highlight={move.power != null && move.power >= 100} />
              <StatCard label="Accuracy" value={move.accuracy != null ? `${move.accuracy}%` : '—'} />
              <StatCard label="PP" value={move.pp != null ? String(move.pp) : '—'} />
              <StatCard
                label="Priority"
                value={move.priority > 0 ? `+${move.priority}` : String(move.priority)}
                highlight={move.priority !== 0}
              />
              {move.meta && (
                <>
                  {move.meta.min_hits && (
                    <StatCard
                      label="Hits"
                      value={
                        move.meta.min_hits === move.meta.max_hits
                          ? String(move.meta.min_hits)
                          : `${move.meta.min_hits}–${move.meta.max_hits}`
                      }
                    />
                  )}
                  {move.meta.ailment?.name && move.meta.ailment.name !== 'none' && (
                    <StatCard label="Ailment" value={capitalize(move.meta.ailment.name)} />
                  )}
                  {move.meta.ailment_chance > 0 && (
                    <StatCard label="Ailment Chance" value={`${move.meta.ailment_chance}%`} />
                  )}
                  {move.meta.flinch_chance > 0 && (
                    <StatCard label="Flinch Chance" value={`${move.meta.flinch_chance}%`} />
                  )}
                  {move.meta.crit_rate > 0 && (
                    <StatCard label="Crit Rate" value={`+${move.meta.crit_rate}`} />
                  )}
                  {move.meta.drain !== 0 && (
                    <StatCard
                      label={move.meta.drain > 0 ? 'Drain' : 'Recoil'}
                      value={`${Math.abs(move.meta.drain)}%`}
                    />
                  )}
                  {move.meta.healing !== 0 && (
                    <StatCard label="Healing" value={`${move.meta.healing}%`} />
                  )}
                </>
              )}
              <StatCard label="Target" value={capitalize(move.target?.name?.replace(/-/g, ' ') ?? 'unknown')} />
              <StatCard label="Generation" value={capitalize(move.generation?.name ?? '')} />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 space-y-6 mt-4">
        {/* Stat changes */}
        {move.stat_changes && move.stat_changes.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <h2 className="text-lg font-bold text-white mb-3">Stat Changes</h2>
            <div className="space-y-2">
              {move.stat_changes.map((sc) => (
                <div key={sc.stat.name} className="flex items-center justify-between">
                  <span className="capitalize text-gray-300">{capitalize(sc.stat.name)}</span>
                  <span className={`font-bold ${sc.change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {sc.change > 0 ? `+${sc.change}` : sc.change}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Game descriptions */}
        {flavorByGame.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <h2 className="text-lg font-bold text-white mb-3">Game Descriptions</h2>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
              {flavorByGame.map((f, i) => (
                <div key={i} className="border-l-2 border-blue-800 pl-3">
                  <div className="text-xs text-gray-500 mb-0.5">
                    {GAME_LABELS[f.version_group.name] ?? capitalize(f.version_group.name)}
                  </div>
                  <div className="text-gray-300 text-sm">{f.flavor_text}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Learned by */}
        {move.learned_by_pokemon && move.learned_by_pokemon.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <h2 className="text-lg font-bold text-white mb-3">
              Learned By ({move.learned_by_pokemon.length} Pokémon)
            </h2>
            <div className="flex flex-wrap gap-2">
              {move.learned_by_pokemon.map((p) => {
                const pid = getPokemonId(p.url);
                return (
                  <Link
                    key={p.name}
                    to={`/pokemon/${pid}`}
                    className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-xl px-3 py-1.5 transition-colors"
                  >
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pid}.png`}
                      alt={p.name}
                      className="w-8 h-8 object-contain"
                    />
                    <span className="text-sm text-gray-300 capitalize">{capitalize(p.name)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="glass rounded-xl p-3 text-center">
      <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">{label}</div>
      <div className={`font-bold text-lg ${highlight ? 'text-yellow-400' : 'text-white'}`}>{value}</div>
    </div>
  );
}
