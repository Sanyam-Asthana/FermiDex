import axios from 'axios';
import type {
  Pokemon,
  PokemonSpecies,
  EvolutionChain,
  LocationAreaEncounter,
  Move,
  NamedResource,
  AbilityDetail,
} from '../types/pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

const cache = new Map<string, unknown>();

async function fetchWithCache<T>(url: string): Promise<T> {
  if (cache.has(url)) {
    return cache.get(url) as T;
  }
  const response = await api.get<T>(url);
  cache.set(url, response.data);
  return response.data;
}

export const GEN_RANGES: Record<number, [number, number]> = {
  1: [1, 151],
  2: [152, 251],
  3: [252, 386],
  4: [387, 493],
  5: [494, 649],
  6: [650, 721],
  7: [722, 809],
  8: [810, 905],
  9: [906, 1025],
};

export async function fetchPokemonList(limit = 1025, offset = 0): Promise<NamedResource[]> {
  const data = await fetchWithCache<{ results: NamedResource[] }>(
    `/pokemon?limit=${limit}&offset=${offset}`
  );
  return data.results;
}

export async function fetchPokemon(nameOrId: string | number): Promise<Pokemon> {
  return fetchWithCache<Pokemon>(`/pokemon/${nameOrId}`);
}

export async function fetchPokemonSpecies(nameOrId: string | number): Promise<PokemonSpecies> {
  return fetchWithCache<PokemonSpecies>(`/pokemon-species/${nameOrId}`);
}

export async function fetchEvolutionChain(url: string): Promise<EvolutionChain> {
  return fetchWithCache<EvolutionChain>(url.replace(BASE_URL, ''));
}

export async function fetchLocationAreaEncounters(pokemonId: number): Promise<LocationAreaEncounter[]> {
  return fetchWithCache<LocationAreaEncounter[]>(`/pokemon/${pokemonId}/encounters`);
}

export async function fetchMove(nameOrId: string | number): Promise<Move> {
  return fetchWithCache<Move>(`/move/${nameOrId}`);
}

export async function fetchMoveList(limit = 937, offset = 0): Promise<NamedResource[]> {
  const data = await fetchWithCache<{ results: NamedResource[] }>(
    `/move?limit=${limit}&offset=${offset}`
  );
  return data.results;
}

export async function fetchAbility(nameOrId: string | number): Promise<AbilityDetail> {
  return fetchWithCache<AbilityDetail>(`/ability/${nameOrId}`);
}

export function getPokemonId(url: string): number {
  const parts = url.split('/').filter(Boolean);
  return parseInt(parts[parts.length - 1]);
}

export function getSpriteUrl(id: number, shiny = false): string {
  if (shiny) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`;
  }
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function getOfficialArtUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}
