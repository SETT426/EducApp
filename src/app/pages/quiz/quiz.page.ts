import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton,
  IonIcon, IonProgressBar, NavController,
} from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';
import { ProgresoService } from '../../services/progreso.service';
import { AnilloComponent } from '../../shared/anillo.component';

@Component({
  selector: 'app-quiz',
  templateUrl: 'quiz.page.html',
  styleUrls: ['quiz.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonButton,
    IonIcon, IonProgressBar, AnilloComponent,
  ],
})
export class QuizPage {
  private readonly nav = inject(NavController);

  readonly progreso = inject(ProgresoService);
  readonly curso = inject(CursosService).obtener(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  readonly esReto = this.curso?.id === 'reto';
  readonly atras = !this.curso || this.esReto ? '/tabs/cursos' : '/curso/' + this.curso.id;
  readonly letras = ['A', 'B', 'C', 'D', 'E'];
  readonly total = this.curso?.preguntas.length ?? 0;

  readonly indice = signal(0);
  readonly seleccion = signal<number | null>(null);
  readonly comprobada = signal(false);
  readonly aciertos = signal(0);
  readonly terminado = signal(false);
  readonly xpGanado = signal(0);
  readonly subioNivel = signal(false);

  readonly confeti = Array.from({ length: 30 }, (_, i) => ({
    x: (i * 37) % 100,
    d: (i % 8) * 140,
    color: ['#f2b134', '#3b5bdb', '#d6336c', '#2f9e44', '#7048e8'][i % 5],
  }));

  /** Lista de una sola pregunta: al cambiar el índice se vuelve a dibujar y se repite la animación. */
  readonly actual = computed(() => (this.curso ? [this.curso.preguntas[this.indice()]] : []));
  readonly esUltima = computed(() => this.indice() === this.total - 1);
  readonly acerto = computed(
    () => this.comprobada() && this.seleccion() === this.curso?.preguntas[this.indice()].correcta,
  );
  readonly avance = computed(() =>
    this.total ? (this.indice() + (this.comprobada() ? 1 : 0)) / this.total : 0,
  );
  readonly porcentaje = computed(() => (this.total ? this.aciertos() / this.total : 0));

  elegir(opcion: number): void {
    if (!this.comprobada()) this.seleccion.set(opcion);
  }

  comprobar(): void {
    if (this.seleccion() === null || this.comprobada()) return;
    this.comprobada.set(true);
    if (this.acerto()) this.aciertos.update((n) => n + 1);
  }

  siguiente(): void {
    if (!this.curso) return;
    if (this.esUltima()) {
      const nivelAntes = this.progreso.nivel();
      const xp = this.esReto
        ? this.progreso.completarReto(this.aciertos(), this.total)
        : this.progreso.guardarPuntaje(this.curso.id, this.aciertos());
      this.xpGanado.set(xp);
      this.subioNivel.set(this.progreso.nivel() > nivelAntes);
      this.terminado.set(true);
      return;
    }
    this.indice.update((n) => n + 1);
    this.seleccion.set(null);
    this.comprobada.set(false);
  }

  reintentar(): void {
    this.indice.set(0);
    this.seleccion.set(null);
    this.comprobada.set(false);
    this.aciertos.set(0);
    this.terminado.set(false);
    this.xpGanado.set(0);
    this.subioNivel.set(false);
  }

  volver(): void {
    this.nav.navigateBack(this.atras);
  }

  titulo(): string {
    const p = this.porcentaje();
    if (p === 1) return '¡Perfecto!';
    if (p >= 0.5) return '¡Buen trabajo!';
    return 'Sigue practicando';
  }

  mensaje(): string {
    const p = this.porcentaje();
    if (p === 1) return 'Respondiste todo bien. Dominas este tema.';
    if (p >= 0.5) return 'Vas por buen camino. Repasa las lecciones y mejora tu puntaje.';
    return 'Repasa las lecciones y vuelve a intentarlo, ¡tú puedes!';
  }
}
