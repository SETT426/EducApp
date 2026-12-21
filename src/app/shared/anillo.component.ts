import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-anillo',
  templateUrl: 'anillo.component.html',
  styleUrls: ['anillo.component.scss'],
})
export class AnilloComponent {
  /** Valor entre 0 y 1 */
  readonly valor = input(0);
  readonly tamano = input(96);
  readonly color = input('var(--ion-color-secondary)');

  readonly porcentaje = computed(() => (Math.min(1, Math.max(0, this.valor())) * 100).toString());
  readonly medida = computed(() => this.tamano() + 'px');
}
