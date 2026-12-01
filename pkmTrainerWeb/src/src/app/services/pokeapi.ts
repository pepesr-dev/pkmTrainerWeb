import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';

// En pokeapi.ts
export interface PokeapiTypeSlot {
  slot: number;
  type: {
    name: string;
    url?: string;
  };
}

//Interfaz con la forma de los datos que devuelve la pokeapi
export interface PokeapiResponse {
  id: number;
  name?: string;
  sprites: {
    front_default: string | null;
    front_shiny?: string | null;
  };
  types: PokeapiTypeSlot[];
}
//Clase injectable en otros composentes o servicios de forma global
@Injectable({
  providedIn: 'root',
})
/**
 * Clase que trabaja con la pokeapi
 */
export class Pokeapi {
  //Obtiene la capacidad de comunicarse con servidores externos
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://pokeapi.co/api/v2/pokemon';

  /**
   * Obtiene la información detallada de un Pokémon a partir de su identificador numérico.
   *
   * @param id - El número identificador único del Pokémon en la Pokédex (ej. 1 para Bulbasaur).
   * @returns Un `Observable` que emitirá la respuesta tipada como `PokeapiResponse` cuando la petición finalice.
   */
  getPokemon(id: number): Observable<PokeapiResponse> {
    return this.http.get<PokeapiResponse>(`${this.apiUrl}/${id}`);
  }
  getPokemons(ids: number[]): Observable<PokeapiResponse[]> {
    const requests = ids.map((id) => this.getPokemon(id));

    return forkJoin(requests);
  }
}
