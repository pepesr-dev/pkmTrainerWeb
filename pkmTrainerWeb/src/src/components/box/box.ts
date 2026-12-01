import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { tap } from 'rxjs';
import { JsonItem, PkmJson } from '../../app/services/pkm-json';

const BOX_SIZE = 30;

@Component({
  selector: 'app-box',
  templateUrl: './box.html',
  styleUrl: './box.css',
})
export class Box {
  private readonly pkmJson = inject(PkmJson);

  readonly isLoading = signal(true);

  readonly rawPokemons = toSignal(
    this.pkmJson.getSavedPkm().pipe(
      tap({
        next: () => this.isLoading.set(false),
        error: () => this.isLoading.set(false),
      }),
    ),
    { initialValue: [] as JsonItem[] },
  );

  readonly currentBoxIndex = signal(0);

  readonly boxes = computed<(JsonItem | null)[][]>(() => {
    const list = this.rawPokemons();
    const totalBoxes = Math.max(1, Math.ceil(list.length / BOX_SIZE));
    const result: (JsonItem | null)[][] = [];

    for (let b = 0; b < totalBoxes; b++) {
      const start = b * BOX_SIZE;
      const slice = list.slice(start, start + BOX_SIZE);
      const slots: (JsonItem | null)[] = [...slice];
      while (slots.length < BOX_SIZE) {
        slots.push(null);
      }
      result.push(slots);
    }

    return result;
  });

  readonly currentSlots = computed<(JsonItem | null)[]>(() => {
    const allBoxes = this.boxes();
    if (allBoxes.length === 0) return [];
    const safeIndex = Math.min(this.currentBoxIndex(), allBoxes.length - 1);
    return allBoxes[safeIndex];
  });

  readonly selectedPokemon = signal<JsonItem | null>(null);

  prevBox(): void {
    this.currentBoxIndex.update((i) => Math.max(0, i - 1));
    this.pkmJson.selectedPokemon.set(null);
  }

  nextBox(): void {
    const maxIndex = Math.max(0, this.boxes().length - 1);
    this.currentBoxIndex.update((i) => Math.min(maxIndex, i + 1));
    this.pkmJson.selectedPokemon.set(null);
  }

  selectPokemon(pkm: JsonItem | null): void {
    this.pkmJson.selectedPokemon.set(pkm);
  }
}
