import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { JsonItem, PkmJson } from '../../app/services/pkm-json';

const DEFAULT_POKEMON_ID = 157; // Typhlosion

@Component({
  selector: 'app-trainer-card',
  templateUrl: './trainer-card.html',
  styleUrl: './trainer-card.css',
})
export class TrainerCard {
  private readonly pkmJson = inject(PkmJson);

  private readonly defaultPokemon = toSignal(this.pkmJson.getPokemonById(DEFAULT_POKEMON_ID), {
    initialValue: null as JsonItem | null,
  });

  readonly displayedPokemon = computed<JsonItem | null>(
    () => this.pkmJson.selectedPokemon() ?? this.defaultPokemon(),
  );
}
