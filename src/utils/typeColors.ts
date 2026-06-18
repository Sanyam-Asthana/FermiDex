export const TYPE_COLORS: Record<string, string> = {
  fire: '#FF6B35',
  water: '#4FC3F7',
  grass: '#3CB34A',
  electric: '#F7C948',
  psychic: '#EC407A',
  ice: '#54D8C1',
  dragon: '#7E57C2',
  dark: '#795548',
  fairy: '#F06292',
  normal: '#9E9E9E',
  fighting: '#C62828',
  flying: '#5C9FD6',
  poison: '#AB47BC',
  ground: '#C8943A',
  rock: '#8D6E63',
  bug: '#7CB342',
  ghost: '#5C6BC0',
  steel: '#78909C',
  stellar: '#A8A8A8',
  unknown: '#68A090',
};

export const TYPE_BG: Record<string, string> = {
  fire: 'bg-orange-500',
  water: 'bg-sky-400',
  grass: 'bg-green-500',
  electric: 'bg-yellow-400',
  psychic: 'bg-pink-500',
  ice: 'bg-teal-300',
  dragon: 'bg-violet-500',
  dark: 'bg-stone-600',
  fairy: 'bg-pink-400',
  normal: 'bg-gray-400',
  fighting: 'bg-red-700',
  flying: 'bg-sky-300',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  rock: 'bg-stone-500',
  bug: 'bg-lime-500',
  ghost: 'bg-indigo-500',
  steel: 'bg-slate-400',
  stellar: 'bg-gray-400',
  unknown: 'bg-teal-600',
};

export const STAT_COLORS: Record<string, string> = {
  hp: '#FF5959',
  attack: '#F5AC78',
  defense: '#FAE078',
  'special-attack': '#9DB7F5',
  'special-defense': '#A7DB8D',
  speed: '#FA92B2',
};

export const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'SpA',
  'special-defense': 'SpD',
  speed: 'SPD',
};

export const DAMAGE_CLASS_COLORS: Record<string, string> = {
  physical: '#C62828',
  special: '#5C6BC0',
  status: '#9E9E9E',
};

export function getTypeColor(type: string): string {
  return TYPE_COLORS[type.toLowerCase()] ?? '#9E9E9E';
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, ' ');
}

export function formatStatName(stat: string): string {
  return STAT_LABELS[stat] ?? capitalize(stat);
}

export function getGenFromId(id: number): number {
  if (id <= 151) return 1;
  if (id <= 251) return 2;
  if (id <= 386) return 3;
  if (id <= 493) return 4;
  if (id <= 649) return 5;
  if (id <= 721) return 6;
  if (id <= 809) return 7;
  if (id <= 905) return 8;
  return 9;
}

export function padId(id: number): string {
  return String(id).padStart(4, '0');
}

export const GENERATION_GAMES: Record<number, string[]> = {
  1: ['red', 'blue', 'yellow'],
  2: ['gold', 'silver', 'crystal'],
  3: ['ruby', 'sapphire', 'emerald', 'firered', 'leafgreen'],
  4: ['diamond', 'pearl', 'platinum', 'heartgold', 'soulsilver'],
  5: ['black', 'white', 'black-2', 'white-2'],
  6: ['x', 'y', 'omega-ruby', 'alpha-sapphire'],
  7: ['sun', 'moon', 'ultra-sun', 'ultra-moon', 'lets-go-pikachu', 'lets-go-eevee'],
  8: ['sword', 'shield', 'brilliant-diamond', 'shining-pearl', 'legends-arceus'],
  9: ['scarlet', 'violet'],
};

export const GAME_LABELS: Record<string, string> = {
  red: 'Red',
  blue: 'Blue',
  yellow: 'Yellow',
  gold: 'Gold',
  silver: 'Silver',
  crystal: 'Crystal',
  ruby: 'Ruby',
  sapphire: 'Sapphire',
  emerald: 'Emerald',
  firered: 'FireRed',
  leafgreen: 'LeafGreen',
  diamond: 'Diamond',
  pearl: 'Pearl',
  platinum: 'Platinum',
  heartgold: 'HeartGold',
  soulsilver: 'SoulSilver',
  black: 'Black',
  white: 'White',
  'black-2': 'Black 2',
  'white-2': 'White 2',
  x: 'X',
  y: 'Y',
  'omega-ruby': 'Omega Ruby',
  'alpha-sapphire': 'Alpha Sapphire',
  sun: 'Sun',
  moon: 'Moon',
  'ultra-sun': 'Ultra Sun',
  'ultra-moon': 'Ultra Moon',
  'lets-go-pikachu': "Let's Go Pikachu",
  'lets-go-eevee': "Let's Go Eevee",
  sword: 'Sword',
  shield: 'Shield',
  'brilliant-diamond': 'Brilliant Diamond',
  'shining-pearl': 'Shining Pearl',
  'legends-arceus': 'Legends: Arceus',
  scarlet: 'Scarlet',
  violet: 'Violet',
};

export const LEARN_METHOD_LABELS: Record<string, string> = {
  'level-up': 'Level Up',
  machine: 'TM/HM',
  tutor: 'Move Tutor',
  egg: 'Egg Move',
  'form-change': 'Form Change',
  'zygarde-cube': 'Zygarde Cube',
  'light-ball-egg': 'Light Ball Egg',
  'colosseum-purification': 'Purification',
  'xd-shadow': 'Shadow',
  'xd-purification': 'Purification',
  'stadium-surfing-pikachu': 'Stadium',
  'virtual-console-transfer': 'VC Transfer',
};
