import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton,
  IonIcon, IonChip, IonLabel, IonProgressBar,
} from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';
import { ProgresoService } from '../../services/progreso.service';

interface Tarjeta {
  frente: string;
  dorso: string;
  tipo: 'pregunta' | 'termino';
}

@Component({
  selector: 'app-tarjetas',
  templateUrl: 'tarjetas.page.html',
  styleUrls: ['tarjetas.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton,
    IonIcon, IonChip, IonLabel, IonProgressBar,
  ],
})
export class TarjetasPage {
  readonly progreso = inject(ProgresoService);
  readonly curso = inject(CursosService).obtener(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  /** Las tarjetas salen de las preguntas del curso y de los términos de su glosario. */
  readonly tarjetas: Tarjeta[] = this.curso
    ? [
        ...this.curso.preguntas.map((p): Tarjeta => ({ frente: p.texto, dorso: p.opciones[p.correcta], tipo: 'pregunta' })),
        ...this.curso.glosario.map((g): Tarjeta => ({ frente: g.termino, dorso: g.definicion, tipo: 'termino' })),
      ]
    : [];
  readonly total = this.tarjetas.length;

  readonly indice = signal(0);
  readonly volteada = signal(false);

  /** Lista de una sola tarjeta: al cambiar el índice se vuelve a dibujar con su animación. */
  readonly actual = computed(() =>
    this.total ? [{ i: this.indice(), t: this.tarjetas[this.indice()] }] : [],
  );

  voltear(): void {
    this.volteada.update((v) => !v);
  }

  mover(paso: number): void {
    const nuevo = this.indice() + paso;
    if (nuevo < 0 || nuevo >= this.total) return;
    this.indice.set(nuevo);
    this.volteada.set(false);
  }

  marcar(sabe: boolean): void {
    if (!this.curso) return;
    this.progreso.marcarTarjeta(this.curso.id, this.indice(), sabe);
    this.mover(1);
  }
}
