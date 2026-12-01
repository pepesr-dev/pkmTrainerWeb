import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { Pokeapi } from './pokeapi';

export interface RawSavePokemon {
  Position: string;
  Species: string;
  Nature: string;
  Gender: string;
  Level: number;
  IsShiny: boolean;
  Ball: string;
  HP_Type?: string;
}

export interface JsonItem {
  id: number;
  species: string;
  nature: string;
  gender: string;
  level: number;
  isShiny: boolean;
  ball: string;
  types: string[];
  sprite: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class PkmJson {
  private readonly http = inject(HttpClient);
  private readonly pokeapi = inject(Pokeapi);
  private readonly jsonUrl = '/json/pkmDiamante.json';

  readonly selectedPokemon = signal<JsonItem | null>(null);

  getSavedPkm(): Observable<JsonItem[]> {
    return this.http.get<RawSavePokemon[]>(this.jsonUrl).pipe(
      switchMap((rawList) => {
        const validItems = rawList
          .map((raw) => {
            const match = raw.Position?.match(/:\s*(\d+)\s*-/);
            const id = match ? Number(match[1]) : 0;
            return { raw, id };
          })
          .filter((entry) => entry.id > 0);

        if (validItems.length === 0) {
          return of([]);
        }

        const requests = validItems.map(({ raw, id }) =>
          this.pokeapi.getPokemon(id).pipe(
            map((apiPkm) => ({
              id,
              species: raw.Species,
              nature: raw.Nature,
              gender: raw.Gender,
              level: raw.Level,
              isShiny: raw.IsShiny,
              ball: raw.Ball,
              types: apiPkm.types.map((t) => t.type.name),
              sprite: raw.IsShiny
                ? (apiPkm.sprites.front_shiny ?? apiPkm.sprites.front_default)
                : apiPkm.sprites.front_default,
            })),
            catchError((err) => {
              console.warn(`No se pudo cargar Pokémon #${id} desde PokeAPI:`, err);
              return of({
                id,
                species: raw.Species,
                nature: raw.Nature,
                gender: raw.Gender,
                level: raw.Level,
                isShiny: raw.IsShiny,
                ball: raw.Ball,
                types: [],
                sprite: null,
              });
            }),
          ),
        );

        return forkJoin(requests);
      }),
      catchError((err) => {
        console.error('Error cargando pkmDiamante.json:', err);
        return of([]);
      }),
    );
  }
  getPokemonById(id: number): Observable<JsonItem | null> {
    return this.getSavedPkm().pipe(map((list) => list.find((pkm) => pkm.id === id) ?? null));
  }
}
