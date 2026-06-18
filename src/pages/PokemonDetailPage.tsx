import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  fetchPokemon,
  fetchPokemonSpecies,
  fetchEvolutionChain,
  fetchLocationAreaEncounters,
  fetchAbility,
  getOfficialArtUrl,
  getSpriteUrl,
} from '../api/pokeapi';
import LoadingSpinner from '../components/LoadingSpinner';
import TypeBadge from '../components/TypeBadge';
import StatBar from '../components/StatBar';
import EvolutionChainDisplay from '../components/EvolutionChain';
import {
  capitalize,
  padId,
  GAME_LABELS,
  LEARN_METHOD_LABELS,
} from '../utils/typeColors';

const TABS = ['Overview', 'Stats', 'Moves', 'Locations', 'Evolution', 'Breeding'] as const;
type Tab = typeof TABS[number];

export default function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>('Overview');
  const [shiny, setShiny] = useState(false);
  const [moveGameFilter, setMoveGameFilter] = useState<string>('all');

  const { data: pokemon, isLoading: pkLoading, error: pkError } = useQuery({
    queryKey: ['pokemon', id],
    queryFn: () => fetchPokemon(id!),
    staleTime: Infinity,
    enabled: !!id,
  });

  const { data: species, isLoading: spLoading } = useQuery({
    queryKey: ['species', pokemon?.species.name],
    queryFn: () => fetchPokemonSpecies(pokemon!.species.name),
    staleTime: Infinity,
    enabled: !!pokemon,
  });

  const { data: evoChain } = useQuery({
    queryKey: ['evo-chain', species?.evolution_chain.url],
    queryFn: () => fetchEvolutionChain(species!.evolution_chain.url),
    staleTime: Infinity,
    enabled: !!species,
  });

  const { data: encounters } = useQuery({
    queryKey: ['encounters', pokemon?.id],
    queryFn: () => fetchLocationAreaEncounters(pokemon!.id),
    staleTime: Infinity,
    enabled: !!pokemon && tab === 'Locations',
  });

  const isLoading = pkLoading || spLoading;

  if (isLoading) return <LoadingSpinner message={`Loading Pokémon #${id}...`} />;
  if (pkError || !pokemon) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 text-xl">Pokémon not found.</p>
        <Link to="/" className="text-blue-400 mt-4 inline-block hover:underline">← Back to Pokédex</Link>
      </div>
    );
  }

  const primaryType = pokemon.types[0]?.type.name ?? 'normal';
  const enFlavorText = species?.flavor_text_entries
    .filter((e) => e.language.name === 'en')
    .reverse()[0]?.flavor_text
    .replace(/\f/g, ' ')
    .replace(/\n/g, ' ') ?? '';

  const genus = species?.genera.find((g) => g.language.name === 'en')?.genus ?? '';
  const totalStats = pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);

  // Group moves by game
  const movesByGame: Record<string, { name: string; level: number; method: string }[]> = {};
  for (const m of pokemon.moves) {
    for (const vgd of m.version_group_details) {
      const game = vgd.version_group.name;
      if (!movesByGame[game]) movesByGame[game] = [];
      movesByGame[game].push({
        name: m.move.name,
        level: vgd.level_learned_at,
        method: vgd.move_learn_method.name,
      });
    }
  }

  const allGames = Object.keys(movesByGame).sort();
  const filteredMoves =
    moveGameFilter === 'all'
      ? Object.entries(movesByGame).flatMap(([game, moves]) =>
          moves.map((m) => ({ ...m, game }))
        )
      : (movesByGame[moveGameFilter] ?? []).map((m) => ({ ...m, game: moveGameFilter }));

  // Sort moves
  const sortedMoves = [...filteredMoves].sort((a, b) => {
    if (a.method === 'level-up' && b.method !== 'level-up') return -1;
    if (b.method === 'level-up' && a.method !== 'level-up') return 1;
    if (a.method === 'level-up' && b.method === 'level-up') return a.level - b.level;
    return a.name.localeCompare(b.name);
  });

  const officialArt = shiny
    ? pokemon.sprites.other?.['official-artwork']?.front_shiny ?? getSpriteUrl(pokemon.id, true)
    : getOfficialArtUrl(pokemon.id);

  return (
    <div className="min-h-screen bg-gray-950 pb-20 fade-in">
      {/* Back nav */}
      <div className="max-w-5xl mx-auto px-4 pt-4">
        <Link to="/" className="text-gray-400 hover:text-white text-sm flex items-center gap-1 mb-4 w-fit">
          ← Pokédex
        </Link>
      </div>

      {/* Hero section */}
      <div className={`relative overflow-hidden`}>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${getTypeHex(primaryType)} 0%, transparent 70%)`,
          }}
        />
        <div className="max-w-5xl mx-auto px-4 py-8 relative">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Left: sprite */}
            <div className="flex flex-col items-center gap-3 flex-shrink-0">
              <div className="relative w-56 h-56">
                <img
                  src={officialArt}
                  alt={pokemon.name}
                  className="w-full h-full object-contain drop-shadow-2xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getSpriteUrl(pokemon.id, shiny);
                  }}
                />
              </div>
              {/* Sprite row */}
              <div className="flex gap-3 items-center">
                <img src={getSpriteUrl(pokemon.id)} alt="front" className="w-12 h-12" />
                <img src={getSpriteUrl(pokemon.id, true)} alt="shiny" className="w-12 h-12" />
                {pokemon.sprites.back_default && (
                  <img src={pokemon.sprites.back_default} alt="back" className="w-12 h-12" />
                )}
              </div>
              <button
                onClick={() => setShiny((s) => !s)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  shiny ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                ✨ {shiny ? 'Shiny' : 'Normal'}
              </button>
            </div>

            {/* Right: info */}
            <div className="flex-1 space-y-4">
              <div>
                <div className="text-gray-400 font-mono text-lg">#{padId(pokemon.id)}</div>
                <h1 className="text-4xl font-black text-white capitalize">
                  {capitalize(pokemon.name)}
                </h1>
                {genus && <div className="text-gray-400 italic">{genus}</div>}
              </div>

              <div className="flex gap-2 flex-wrap">
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} type={t.type.name} size="lg" />
                ))}
              </div>

              {enFlavorText && (
                <p className="text-gray-300 text-sm leading-relaxed max-w-md glass rounded-xl p-3">
                  {enFlavorText}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <InfoTile label="Height" value={`${(pokemon.height / 10).toFixed(1)} m`} />
                <InfoTile label="Weight" value={`${(pokemon.weight / 10).toFixed(1)} kg`} />
                <InfoTile label="Base EXP" value={String(pokemon.base_experience ?? '—')} />
                {species && (
                  <>
                    <InfoTile label="Capture Rate" value={`${species.capture_rate} (${Math.round((species.capture_rate / 255) * 100)}%)`} />
                    <InfoTile label="Base Happiness" value={String(species.base_happiness)} />
                    <InfoTile label="Growth Rate" value={capitalize(species.growth_rate.name)} />
                  </>
                )}
              </div>

              {/* Abilities */}
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase mb-2 tracking-wider">Abilities</div>
                <div className="flex gap-2 flex-wrap">
                  {pokemon.abilities.map((a) => (
                    <AbilityChip key={a.ability.name} name={a.ability.name} isHidden={a.is_hidden} />
                  ))}
                </div>
              </div>

              {/* Special flags */}
              {species && (
                <div className="flex gap-2 flex-wrap">
                  {species.is_legendary && (
                    <span className="bg-yellow-600/30 border border-yellow-600 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold">
                      ⭐ Legendary
                    </span>
                  )}
                  {species.is_mythical && (
                    <span className="bg-purple-600/30 border border-purple-600 text-purple-400 px-3 py-1 rounded-full text-xs font-bold">
                      ✨ Mythical
                    </span>
                  )}
                  {species.is_baby && (
                    <span className="bg-pink-600/30 border border-pink-600 text-pink-400 px-3 py-1 rounded-full text-xs font-bold">
                      🍼 Baby
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex gap-1 bg-gray-900 rounded-xl p-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors flex-1 ${
                tab === t
                  ? 'bg-red-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {/* OVERVIEW */}
          {tab === 'Overview' && (
            <div className="space-y-6 fade-in">
              {/* Type effectiveness */}
              <TypeEffectivenessTable types={pokemon.types.map((t) => t.type.name)} />

              {/* Held items */}
              {pokemon.held_items.length > 0 && (
                <div className="glass rounded-2xl p-5">
                  <h2 className="text-lg font-bold text-white mb-3">Held Items</h2>
                  <div className="space-y-2">
                    {pokemon.held_items.map((hi) => (
                      <div key={hi.item.name} className="flex items-center justify-between">
                        <span className="capitalize text-gray-300">{capitalize(hi.item.name)}</span>
                        <div className="flex gap-2">
                          {hi.version_details.map((vd) => (
                            <span key={vd.version.name} className="text-xs bg-gray-800 rounded px-2 py-0.5 text-gray-400">
                              {capitalize(vd.version.name)}: {vd.rarity}%
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pokédex entries */}
              {species && (
                <div className="glass rounded-2xl p-5">
                  <h2 className="text-lg font-bold text-white mb-3">Pokédex Entries</h2>
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {species.flavor_text_entries
                      .filter((e) => e.language.name === 'en')
                      .map((e, i) => (
                        <div key={i} className="border-l-2 border-red-800 pl-3">
                          <div className="text-xs text-gray-500 mb-0.5">{capitalize(e.version.name)}</div>
                          <div className="text-gray-300 text-sm leading-relaxed">
                            {e.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ')}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STATS */}
          {tab === 'Stats' && (
            <div className="glass rounded-2xl p-6 space-y-4 fade-in">
              <h2 className="text-lg font-bold text-white mb-2">Base Stats</h2>
              {pokemon.stats.map((s) => (
                <StatBar key={s.stat.name} statName={s.stat.name} value={s.base_stat} />
              ))}
              <div className="border-t border-gray-700 pt-3 flex items-center gap-3">
                <div className="w-10 text-right text-xs font-bold text-gray-400 uppercase">TOTAL</div>
                <div className="w-8 text-right text-sm font-black text-white">{totalStats}</div>
                <div className="flex-1 text-xs text-gray-500">
                  {totalStats >= 600 ? '🔥 Uber tier' : totalStats >= 500 ? '⭐ Excellent' : totalStats >= 400 ? '✓ Good' : 'Average'}
                </div>
              </div>
            </div>
          )}

          {/* MOVES */}
          {tab === 'Moves' && (
            <div className="space-y-4 fade-in">
              {/* Game filter */}
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setMoveGameFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    moveGameFilter === 'all' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                  }`}
                >
                  All Games
                </button>
                {allGames.map((g) => (
                  <button
                    key={g}
                    onClick={() => setMoveGameFilter(g)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      moveGameFilter === g ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    {GAME_LABELS[g] ?? capitalize(g)}
                  </button>
                ))}
              </div>

              <div className="glass rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-700 text-gray-400 text-left">
                      <th className="px-4 py-3">Move</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3">Level</th>
                      {moveGameFilter === 'all' && <th className="px-4 py-3">Game</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedMoves.map((m, i) => (
                      <tr
                        key={`${m.name}-${m.game}-${m.method}-${i}`}
                        className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
                      >
                        <td className="px-4 py-2">
                          <Link
                            to={`/moves/${m.name}`}
                            className="capitalize text-blue-400 hover:text-blue-300 hover:underline font-medium"
                          >
                            {capitalize(m.name)}
                          </Link>
                        </td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${getMethodStyle(m.method)}`}>
                            {LEARN_METHOD_LABELS[m.method] ?? capitalize(m.method)}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-gray-400">
                          {m.method === 'level-up' ? (m.level === 0 ? 'Evo' : m.level) : '—'}
                        </td>
                        {moveGameFilter === 'all' && (
                          <td className="px-4 py-2 text-gray-500 text-xs">
                            {GAME_LABELS[m.game] ?? capitalize(m.game)}
                          </td>
                        )}
                      </tr>
                    ))}
                    {sortedMoves.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                          No moves data for this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LOCATIONS */}
          {tab === 'Locations' && (
            <div className="space-y-3 fade-in">
              {!encounters && (
                <LoadingSpinner message="Loading location data..." />
              )}
              {encounters && encounters.length === 0 && (
                <div className="glass rounded-2xl p-8 text-center text-gray-500">
                  Not found in the wild in any game.
                </div>
              )}
              {encounters && encounters.length > 0 && (
                <div className="glass rounded-2xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-700 text-gray-400 text-left">
                        <th className="px-4 py-3">Location</th>
                        <th className="px-4 py-3">Game</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Levels</th>
                        <th className="px-4 py-3">Chance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {encounters.flatMap((enc) =>
                        enc.version_details.flatMap((vd) =>
                          vd.encounter_details.map((ed, i) => (
                            <tr
                              key={`${enc.location_area.name}-${vd.version.name}-${i}`}
                              className="border-b border-gray-800/50 hover:bg-gray-800/30"
                            >
                              <td className="px-4 py-2 capitalize text-gray-300">
                                {capitalize(enc.location_area.name.replace(/-/g, ' '))}
                              </td>
                              <td className="px-4 py-2 text-gray-400 text-xs">
                                {GAME_LABELS[vd.version.name] ?? capitalize(vd.version.name)}
                              </td>
                              <td className="px-4 py-2 text-gray-400 capitalize text-xs">
                                {capitalize(ed.method.name.replace(/-/g, ' '))}
                              </td>
                              <td className="px-4 py-2 text-gray-400 text-xs">
                                {ed.min_level === ed.max_level
                                  ? ed.min_level
                                  : `${ed.min_level}–${ed.max_level}`}
                              </td>
                              <td className="px-4 py-2">
                                <span className={`text-xs font-semibold ${
                                  ed.chance >= 50 ? 'text-green-400' : ed.chance >= 20 ? 'text-yellow-400' : 'text-red-400'
                                }`}>
                                  {ed.chance}%
                                </span>
                              </td>
                            </tr>
                          ))
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* EVOLUTION */}
          {tab === 'Evolution' && (
            <div className="glass rounded-2xl p-6 fade-in">
              <h2 className="text-lg font-bold text-white mb-4">Evolution Chain</h2>
              {evoChain ? (
                <EvolutionChainDisplay chain={evoChain.chain} currentId={pokemon.id} />
              ) : (
                <LoadingSpinner message="Loading evolution chain..." />
              )}
            </div>
          )}

          {/* BREEDING */}
          {tab === 'Breeding' && species && (
            <div className="space-y-4 fade-in">
              <div className="glass rounded-2xl p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                <BreedingTile label="Egg Groups" value={species.egg_groups.map((e) => capitalize(e.name)).join(', ') || '—'} />
                <BreedingTile label="Hatch Steps" value={`${((species.hatch_counter + 1) * 255).toLocaleString()}`} />
                <BreedingTile label="Hatch Cycles" value={String(species.hatch_counter + 1)} />
                <BreedingTile
                  label="Gender Ratio"
                  value={
                    species.gender_rate === -1
                      ? 'Genderless'
                      : `♂ ${((8 - species.gender_rate) / 8 * 100).toFixed(1)}% / ♀ ${(species.gender_rate / 8 * 100).toFixed(1)}%`
                  }
                />
                <BreedingTile label="Color" value={capitalize(species.color?.name ?? '—')} />
                <BreedingTile label="Shape" value={capitalize(species.shape?.name ?? '—')} />
                {species.habitat && (
                  <BreedingTile label="Habitat" value={capitalize(species.habitat.name)} />
                )}
              </div>

              {/* Varieties */}
              {species.varieties.length > 1 && (
                <div className="glass rounded-2xl p-5">
                  <h2 className="text-lg font-bold text-white mb-3">Forms & Varieties</h2>
                  <div className="flex gap-3 flex-wrap">
                    {species.varieties.map((v) => {
                      const vid = parseInt(v.pokemon.url.split('/').filter(Boolean).pop()!);
                      return (
                        <Link
                          key={v.pokemon.name}
                          to={`/pokemon/${vid}`}
                          className="flex flex-col items-center gap-1 p-3 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors"
                        >
                          <img
                            src={getOfficialArtUrl(vid)}
                            alt={v.pokemon.name}
                            className="w-16 h-16 object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = getSpriteUrl(vid);
                            }}
                          />
                          <span className="text-xs text-gray-300 capitalize text-center">
                            {capitalize(v.pokemon.name)}
                          </span>
                          {v.is_default && (
                            <span className="text-xs text-green-400">Default</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-3 text-center">
      <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">{label}</div>
      <div className="text-white font-semibold text-sm">{value}</div>
    </div>
  );
}

function BreedingTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">{label}</div>
      <div className="text-white font-medium">{value}</div>
    </div>
  );
}

function AbilityChip({ name, isHidden }: { name: string; isHidden: boolean }) {
  const { data } = useQuery({
    queryKey: ['ability', name],
    queryFn: () => fetchAbility(name),
    staleTime: Infinity,
  });

  const shortEffect = data?.effect_entries.find((e) => e.language.name === 'en')?.short_effect ?? '';

  return (
    <div className="group relative">
      <span
        className={`px-3 py-1.5 rounded-xl text-sm font-medium cursor-help inline-block ${
          isHidden
            ? 'bg-purple-900/40 border border-purple-700 text-purple-300'
            : 'bg-gray-700 text-gray-200'
        }`}
      >
        {capitalize(name)} {isHidden && <span className="text-xs text-purple-400">(Hidden)</span>}
      </span>
      {shortEffect && (
        <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-gray-900 border border-gray-700 rounded-xl text-xs text-gray-300 z-10 invisible group-hover:visible pointer-events-none shadow-xl">
          {shortEffect}
        </div>
      )}
    </div>
  );
}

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

function getTypeHex(type: string): string {
  const map: Record<string, string> = {
    fire: '#FF6B35', water: '#4FC3F7', grass: '#3CB34A', electric: '#F7C948',
    psychic: '#EC407A', ice: '#54D8C1', dragon: '#7E57C2', dark: '#795548',
    fairy: '#F06292', normal: '#9E9E9E', fighting: '#C62828', flying: '#5C9FD6',
    poison: '#AB47BC', ground: '#C8943A', rock: '#8D6E63', bug: '#7CB342',
    ghost: '#5C6BC0', steel: '#78909C',
  };
  return map[type] ?? '#9E9E9E';
}

function TypeEffectivenessTable({ types }: { types: string[] }) {
  const allTypes = Object.keys(TYPE_CHART);

  const effectiveness: Record<string, number> = {};
  for (const atk of allTypes) {
    let mult = 1;
    for (const def of types) {
      mult *= TYPE_CHART[atk]?.[def] ?? 1;
    }
    effectiveness[atk] = mult;
  }

  const groups = {
    'Immune (0×)': allTypes.filter((t) => effectiveness[t] === 0),
    'Resists (¼×)': allTypes.filter((t) => effectiveness[t] === 0.25),
    'Resists (½×)': allTypes.filter((t) => effectiveness[t] === 0.5),
    'Neutral (1×)': allTypes.filter((t) => effectiveness[t] === 1),
    'Weak (2×)': allTypes.filter((t) => effectiveness[t] === 2),
    'Very Weak (4×)': allTypes.filter((t) => effectiveness[t] === 4),
  };

  return (
    <div className="glass rounded-2xl p-5">
      <h2 className="text-lg font-bold text-white mb-4">Type Effectiveness (Defending)</h2>
      <div className="space-y-3">
        {Object.entries(groups)
          .filter(([, types]) => types.length > 0)
          .map(([label, ts]) => {
            const isWeakness = label.includes('Weak');
            const isImmune = label.includes('Immune');
            const isResist = label.includes('Resist') || label.includes('¼');
            return (
              <div key={label} className="flex items-start gap-3">
                <span
                  className={`text-xs font-bold w-28 flex-shrink-0 mt-1 ${
                    isImmune ? 'text-gray-400'
                    : isResist ? 'text-green-400'
                    : isWeakness ? 'text-red-400'
                    : 'text-gray-500'
                  }`}
                >
                  {label}
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {ts.map((t) => (
                    <TypeBadge key={t} type={t} size="sm" />
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}

function getMethodStyle(method: string): string {
  const styles: Record<string, string> = {
    'level-up': 'bg-green-900/40 text-green-400 border border-green-800',
    machine: 'bg-blue-900/40 text-blue-400 border border-blue-800',
    tutor: 'bg-purple-900/40 text-purple-400 border border-purple-800',
    egg: 'bg-yellow-900/40 text-yellow-400 border border-yellow-800',
    'form-change': 'bg-pink-900/40 text-pink-400 border border-pink-800',
  };
  return styles[method] ?? 'bg-gray-800 text-gray-400';
}
