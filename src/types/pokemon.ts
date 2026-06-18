export interface NamedResource {
  name: string;
  url: string;
}

export interface PokemonListItem {
  name: string;
  url: string;
  id: number;
  sprite: string;
  types: string[];
}

export interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: NamedResource;
}

export interface PokemonType {
  slot: number;
  type: NamedResource;
}

export interface PokemonAbility {
  ability: NamedResource;
  is_hidden: boolean;
  slot: number;
}

export interface VersionGroupDetail {
  level_learned_at: number;
  move_learn_method: NamedResource;
  version_group: NamedResource;
}

export interface PokemonMove {
  move: NamedResource;
  version_group_details: VersionGroupDetail[];
}

export interface PokemonSprites {
  front_default: string | null;
  front_shiny: string | null;
  back_default: string | null;
  back_shiny: string | null;
  other: {
    'official-artwork': {
      front_default: string | null;
      front_shiny: string | null;
    };
    home: {
      front_default: string | null;
      front_shiny: string | null;
    };
  };
}

export interface PokemonHeldItem {
  item: NamedResource;
  version_details: {
    rarity: number;
    version: NamedResource;
  }[];
}

export interface Pokemon {
  id: number;
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  is_default: boolean;
  order: number;
  abilities: PokemonAbility[];
  forms: NamedResource[];
  held_items: PokemonHeldItem[];
  location_area_encounters: string;
  moves: PokemonMove[];
  species: NamedResource;
  sprites: PokemonSprites;
  stats: PokemonStat[];
  types: PokemonType[];
  past_types: {
    generation: NamedResource;
    types: PokemonType[];
  }[];
}

export interface FlavorTextEntry {
  flavor_text: string;
  language: NamedResource;
  version: NamedResource;
}

export interface GenusEntry {
  genus: string;
  language: NamedResource;
}

export interface EggGroup {
  name: string;
  url: string;
}

export interface EvolutionChainRef {
  url: string;
}

export interface PokemonSpecies {
  id: number;
  name: string;
  order: number;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  hatch_counter: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  growth_rate: NamedResource;
  pokedex_numbers: {
    entry_number: number;
    pokedex: NamedResource;
  }[];
  egg_groups: EggGroup[];
  color: NamedResource;
  shape: NamedResource;
  evolves_from_species: NamedResource | null;
  evolution_chain: EvolutionChainRef;
  habitat: NamedResource | null;
  generation: NamedResource;
  names: {
    name: string;
    language: NamedResource;
  }[];
  flavor_text_entries: FlavorTextEntry[];
  form_descriptions: unknown[];
  genera: GenusEntry[];
  varieties: {
    is_default: boolean;
    pokemon: NamedResource;
  }[];
}

export interface EvolutionDetail {
  item: NamedResource | null;
  trigger: NamedResource;
  gender: number | null;
  held_item: NamedResource | null;
  known_move: NamedResource | null;
  known_move_type: NamedResource | null;
  location: NamedResource | null;
  min_affection: number | null;
  min_beauty: number | null;
  min_happiness: number | null;
  min_level: number | null;
  needs_overworld_rain: boolean;
  party_species: NamedResource | null;
  party_type: NamedResource | null;
  relative_physical_stats: number | null;
  time_of_day: string;
  trade_species: NamedResource | null;
  turn_upside_down: boolean;
}

export interface ChainLink {
  is_baby: boolean;
  species: NamedResource;
  evolution_details: EvolutionDetail[];
  evolves_to: ChainLink[];
}

export interface EvolutionChain {
  id: number;
  baby_trigger_item: NamedResource | null;
  chain: ChainLink;
}

export interface LocationAreaEncounter {
  location_area: NamedResource;
  version_details: {
    encounter_details: {
      chance: number;
      condition_values: NamedResource[];
      max_level: number;
      method: NamedResource;
      min_level: number;
    }[];
    max_chance: number;
    version: NamedResource;
  }[];
}

export interface MoveFlavorText {
  flavor_text: string;
  language: NamedResource;
  version_group: NamedResource;
}

export interface MoveStatChange {
  change: number;
  stat: NamedResource;
}

export interface Move {
  id: number;
  name: string;
  accuracy: number | null;
  effect_chance: number | null;
  pp: number | null;
  priority: number;
  power: number | null;
  contest_combos: unknown;
  contest_type: NamedResource | null;
  contest_effect: { url: string } | null;
  damage_class: NamedResource;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: NamedResource;
  }[];
  effect_changes: unknown[];
  flavor_text_entries: MoveFlavorText[];
  generation: NamedResource;
  machines: unknown[];
  meta: {
    ailment: NamedResource;
    category: NamedResource;
    min_hits: number | null;
    max_hits: number | null;
    min_turns: number | null;
    max_turns: number | null;
    drain: number;
    healing: number;
    crit_rate: number;
    ailment_chance: number;
    flinch_chance: number;
    stat_chance: number;
  } | null;
  names: {
    name: string;
    language: NamedResource;
  }[];
  past_values: unknown[];
  stat_changes: MoveStatChange[];
  super_contest_effect: { url: string } | null;
  target: NamedResource;
  type: NamedResource;
  learned_by_pokemon: NamedResource[];
}

export interface AbilityDetail {
  id: number;
  name: string;
  is_main_series: boolean;
  generation: NamedResource;
  names: { name: string; language: NamedResource }[];
  effect_entries: { effect: string; short_effect: string; language: NamedResource }[];
  effect_changes: unknown[];
  flavor_text_entries: { flavor_text: string; language: NamedResource; version_group: NamedResource }[];
  pokemon: { is_hidden: boolean; slot: number; pokemon: NamedResource }[];
}
