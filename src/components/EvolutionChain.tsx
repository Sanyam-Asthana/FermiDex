import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchPokemon, getOfficialArtUrl, getPokemonId, getSpriteUrl } from '../api/pokeapi';
import type { ChainLink, EvolutionDetail } from '../types/pokemon';
import TypeBadge from './TypeBadge';
import { capitalize } from '../utils/typeColors';

interface Props {
  chain: ChainLink;
  currentId: number;
}

function getEvolutionTriggerText(detail: EvolutionDetail): string {
  const parts: string[] = [];

  if (detail.trigger.name === 'use-item' && detail.item) {
    return `Use ${capitalize(detail.item.name)}`;
  }
  if (detail.trigger.name === 'trade') {
    if (detail.held_item) parts.push(`Trade holding ${capitalize(detail.held_item.name)}`);
    else if (detail.trade_species) parts.push(`Trade for ${capitalize(detail.trade_species.name)}`);
    else parts.push('Trade');
    return parts.join(' + ');
  }
  if (detail.trigger.name === 'shed') {
    return 'Shed (empty slot + Poké Ball)';
  }

  if (detail.min_level) parts.push(`Lv. ${detail.min_level}`);
  else if (detail.trigger.name === 'level-up') parts.push('Level up');

  if (detail.item) parts.push(`Use ${capitalize(detail.item.name)}`);
  if (detail.held_item) parts.push(`Hold ${capitalize(detail.held_item.name)}`);
  if (detail.min_happiness) parts.push(`Happiness ≥ ${detail.min_happiness}`);
  if (detail.min_affection) parts.push(`Affection ≥ ${detail.min_affection}`);
  if (detail.min_beauty) parts.push(`Beauty ≥ ${detail.min_beauty}`);
  if (detail.time_of_day) parts.push(capitalize(detail.time_of_day));
  if (detail.location) parts.push(`at ${capitalize(detail.location.name)}`);
  if (detail.known_move) parts.push(`Know ${capitalize(detail.known_move.name)}`);
  if (detail.known_move_type) parts.push(`Know ${capitalize(detail.known_move_type.name)} move`);
  if (detail.needs_overworld_rain) parts.push('In rain');
  if (detail.turn_upside_down) parts.push('Upside down');
  if (detail.relative_physical_stats !== null && detail.relative_physical_stats !== undefined) {
    const rps = detail.relative_physical_stats;
    parts.push(rps > 0 ? 'ATK > DEF' : rps < 0 ? 'ATK < DEF' : 'ATK = DEF');
  }

  return parts.join(' + ') || capitalize(detail.trigger.name.replace(/-/g, ' '));
}

function EvoPokemonCard({
  name,
  isCurrent,
  evolutionDetails,
}: {
  name: string;
  isCurrent: boolean;
  evolutionDetails?: EvolutionDetail[];
}) {
  const { data: pokemon } = useQuery({
    queryKey: ['pokemon', name],
    queryFn: () => fetchPokemon(name),
    staleTime: Infinity,
  });


  return (
    <div className="flex flex-col items-center gap-1 min-w-28">
      {evolutionDetails && evolutionDetails.length > 0 && (
        <div className="flex flex-col items-center mb-2">
          <div className="text-gray-500 text-2xl font-bold leading-none">↓</div>
          <div className="flex flex-col gap-0.5 mt-1">
            {evolutionDetails.map((d, i) => (
              <div
                key={i}
                className="text-xs text-yellow-400 bg-yellow-900/20 border border-yellow-800/40 rounded-lg px-2 py-0.5 text-center max-w-32"
              >
                {getEvolutionTriggerText(d)}
              </div>
            ))}
          </div>
        </div>
      )}
      <Link
        to={pokemon ? `/pokemon/${pokemon.id}` : '#'}
        className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all w-full ${
          isCurrent
            ? 'bg-red-900/30 border-2 border-red-500 ring-2 ring-red-500/20'
            : 'bg-gray-800/40 border border-gray-700 hover:border-gray-500 hover:bg-gray-700/40'
        }`}
      >
        {pokemon ? (
          <img
            src={getOfficialArtUrl(pokemon.id)}
            alt={name}
            className="w-20 h-20 object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).src = getSpriteUrl(pokemon.id);
            }}
          />
        ) : (
          <div className="w-20 h-20 bg-gray-700 rounded-full animate-pulse" />
        )}
        <span className="text-xs font-semibold text-white capitalize text-center">
          {capitalize(name)}
        </span>
        {pokemon && (
          <span className="text-xs text-gray-500 font-mono">
            #{String(pokemon.id).padStart(4, '0')}
          </span>
        )}
        <div className="flex gap-1 flex-wrap justify-center">
          {pokemon?.types.map((t) => (
            <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
          ))}
        </div>
      </Link>
    </div>
  );
}

function ChainNode({ node, currentId, isFirst }: { node: ChainLink; currentId: number; isFirst?: boolean }) {
  const speciesId = getPokemonId(node.species.url);
  const isCurrent = speciesId === currentId;

  return (
    <div className="flex flex-col items-center">
      <EvoPokemonCard
        name={node.species.name}
        isCurrent={isCurrent}
        evolutionDetails={isFirst ? undefined : node.evolution_details}
      />
      {node.evolves_to.length > 0 && (
        <div
          className={`flex gap-6 mt-3 flex-wrap justify-center`}
        >
          {node.evolves_to.map((child) => (
            <ChainNode key={child.species.name} node={child} currentId={currentId} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function EvolutionChainDisplay({ chain, currentId }: Props) {
  return (
    <div className="flex justify-center overflow-x-auto py-4">
      <ChainNode node={chain} currentId={currentId} isFirst />
    </div>
  );
}
