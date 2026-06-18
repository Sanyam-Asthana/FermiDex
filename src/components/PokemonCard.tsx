import { Link } from 'react-router-dom';
import TypeBadge from './TypeBadge';
import { getOfficialArtUrl, getSpriteUrl } from '../api/pokeapi';
import { capitalize, padId } from '../utils/typeColors';

interface Props {
  id: number;
  name: string;
  types: string[];
}

const TYPE_GRADIENTS: Record<string, string> = {
  fire: 'from-orange-900/40 to-red-900/20',
  water: 'from-sky-900/40 to-blue-900/20',
  grass: 'from-green-900/40 to-emerald-900/20',
  electric: 'from-yellow-900/40 to-amber-900/20',
  psychic: 'from-pink-900/40 to-rose-900/20',
  ice: 'from-teal-900/40 to-cyan-900/20',
  dragon: 'from-violet-900/40 to-purple-900/20',
  dark: 'from-stone-900/40 to-gray-900/20',
  fairy: 'from-pink-900/40 to-fuchsia-900/20',
  normal: 'from-gray-800/40 to-gray-900/20',
  fighting: 'from-red-900/40 to-orange-900/20',
  flying: 'from-sky-800/40 to-blue-800/20',
  poison: 'from-purple-900/40 to-violet-900/20',
  ground: 'from-yellow-900/40 to-amber-900/20',
  rock: 'from-stone-800/40 to-stone-900/20',
  bug: 'from-lime-900/40 to-green-900/20',
  ghost: 'from-indigo-900/40 to-violet-900/20',
  steel: 'from-slate-800/40 to-gray-900/20',
};

export default function PokemonCard({ id, name, types }: Props) {
  const primaryType = types[0] ?? 'normal';
  const gradient = TYPE_GRADIENTS[primaryType] ?? 'from-gray-800/40 to-gray-900/20';

  return (
    <Link to={`/pokemon/${id}`}>
      <div
        className={`pokemon-card glass rounded-2xl p-4 flex flex-col items-center gap-2 bg-gradient-to-br ${gradient}`}
      >
        <div className="text-xs text-gray-500 font-mono self-end">#{padId(id)}</div>
        <div className="relative w-24 h-24 flex items-center justify-center">
          <img
            src={getOfficialArtUrl(id)}
            alt={name}
            className="w-full h-full object-contain drop-shadow-lg"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = getSpriteUrl(id);
            }}
          />
        </div>
        <div className="text-sm font-bold text-white text-center capitalize">
          {capitalize(name)}
        </div>
        <div className="flex gap-1 flex-wrap justify-center">
          {types.map((t) => (
            <TypeBadge key={t} type={t} size="sm" />
          ))}
        </div>
      </div>
    </Link>
  );
}
