import { useState, useMemo, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchPokemonList, getPokemonId } from '../api/pokeapi';
import PokemonCard from '../components/PokemonCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { GEN_RANGES } from '../api/pokeapi';
import { capitalize } from '../utils/typeColors';

const ALL_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost',
  'dragon', 'dark', 'steel', 'fairy',
];

interface PokemonMini {
  id: number;
  name: string;
  types: string[];
}

const miniCache = new Map<number, PokemonMini>();

export default function PokedexPage() {
  const [search, setSearch] = useState('');
  const [genFilter, setGenFilter] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'id' | 'name'>('id');
  const [pokemonData, setPokemonData] = useState<Map<number, PokemonMini>>(new Map());
  const [loadedCount, setLoadedCount] = useState(0);
  const fetchingRef = useRef(false);

  const { data: pokemonList, isLoading: listLoading } = useQuery({
    queryKey: ['pokemon-list'],
    queryFn: () => fetchPokemonList(1025),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (!pokemonList || fetchingRef.current) return;
    fetchingRef.current = true;

    const fetchBatch = async (items: { name: string; url: string }[]) => {
      const BATCH = 20;
      for (let i = 0; i < items.length; i += BATCH) {
        const batch = items.slice(i, i + BATCH);
        await Promise.all(
          batch.map(async (item) => {
            const id = getPokemonId(item.url);
            if (miniCache.has(id)) {
              setPokemonData((prev) => {
                const next = new Map(prev);
                next.set(id, miniCache.get(id)!);
                return next;
              });
              setLoadedCount((c) => c + 1);
              return;
            }
            try {
              const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
              const data = await res.json();
              const mini: PokemonMini = {
                id,
                name: data.name,
                types: data.types.map((t: { type: { name: string } }) => t.type.name),
              };
              miniCache.set(id, mini);
              setPokemonData((prev) => {
                const next = new Map(prev);
                next.set(id, mini);
                return next;
              });
              setLoadedCount((c) => c + 1);
            } catch {
              // skip failed
            }
          })
        );
      }
    };

    fetchBatch(pokemonList);
  }, [pokemonList]);

  const filtered = useMemo(() => {
    let items = Array.from(pokemonData.values());

    if (genFilter !== null) {
      const [min, max] = GEN_RANGES[genFilter];
      items = items.filter((p) => p.id >= min && p.id <= max);
    }

    if (typeFilter) {
      items = items.filter((p) => p.types.includes(typeFilter));
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) => p.name.includes(q) || String(p.id).includes(q)
      );
    }

    items.sort((a, b) =>
      sortBy === 'id' ? a.id - b.id : a.name.localeCompare(b.name)
    );

    return items;
  }, [pokemonData, search, genFilter, typeFilter, sortBy]);

  const progress = pokemonList ? Math.round((loadedCount / pokemonList.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Hero */}
      <div className="bg-gradient-to-b from-red-900/30 to-gray-950 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl font-black text-white mb-2">
            Pokémon <span className="text-pokered">Database</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Complete data for all 1025 Pokémon across Generations I–IX
          </p>
          {progress < 100 && (
            <div className="mt-4 max-w-xs mx-auto">
              <div className="text-xs text-gray-500 mb-1">Loading Pokémon data... {progress}%</div>
              <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-red-600 rounded-full transition-all duration-300"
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
          {/* Search + Sort */}
          <div className="flex gap-3 flex-wrap">
            <input
              type="text"
              placeholder="Search by name or #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-64 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'id' | 'name')}
              className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-red-500"
            >
              <option value="id">Sort: #ID</option>
              <option value="name">Sort: Name</option>
            </select>
          </div>

          {/* Gen filter */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setGenFilter(null)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                genFilter === null ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              All Gens
            </button>
            {Object.keys(GEN_RANGES).map((g) => (
              <button
                key={g}
                onClick={() => setGenFilter(Number(g) === genFilter ? null : Number(g))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  genFilter === Number(g) ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                Gen {g}
              </button>
            ))}
          </div>

          {/* Type filter */}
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

        {/* Results count */}
        <div className="text-gray-500 text-sm mb-4">
          {filtered.length} Pokémon {loadedCount < (pokemonList?.length ?? 1025) ? `(${loadedCount} loaded)` : ''}
        </div>

        {listLoading ? (
          <LoadingSpinner message="Fetching Pokémon list..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filtered.map((p) => (
              <PokemonCard key={p.id} id={p.id} name={p.name} types={p.types} />
            ))}
          </div>
        )}

        {filtered.length === 0 && !listLoading && loadedCount > 0 && (
          <div className="text-center py-20 text-gray-500">
            No Pokémon match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
