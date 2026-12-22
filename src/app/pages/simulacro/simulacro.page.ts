import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonButton, IonIcon, IonProgressBar, NavController } from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';

@Component({
  selector: 'app-simulacro',
  templateUrl: 'simulacro.page.html',
  styleUrls: ['simulacro.page.scss'],
  imports: [DecimalPipe, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonButton, IonIcon, IonProgressBar],
})
export class SimulacroPage implements OnDestroy {
  private readonly nav = inject(NavController);
  readonly curso = inject(CursosService).obtener(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  readonly indice = signal(0);
  readonly seleccion = signal<number | null>(null);
  readonly respuestas = signal<(number | null)[]>([]);
  readonly segundos = signal(60);
  readonly terminado = signal(false);
  private temporizador?: ReturnType<typeof setInterval>;
  readonly total = this.curso?.preguntas.length ?? 0;
  readonly actual = computed(() => this.curso?.preguntas[this.indice()]);
  readonly nota = computed(() => {
    const correctas = this.curso?.preguntas.reduce((n, p, i) => n + (this.respuestas()[i] === p.correcta ? 1 : 0), 0) ?? 0;
    return this.total ? (correctas / this.total) * 10 : 0;
  });
  readonly errores = computed(() => this.curso?.preguntas.map((pregunta, i) => ({ pregunta, respuesta: this.respuestas()[i] }))
    .filter((item) => item.respuesta !== item.pregunta.correcta) ?? []);

  constructor() { if (this.total) this.iniciarReloj(); else this.terminado.set(true); }
  ngOnDestroy(): void { this.detenerReloj(); }
  elegir(opcion: number): void { if (!this.terminado()) this.seleccion.set(opcion); }
  siguiente(): void {
    if (!this.curso || this.terminado()) return;
    const nuevas = [...this.respuestas()];
    nuevas[this.indice()] = this.seleccion();
    this.respuestas.set(nuevas);
    if (this.indice() >= this.total - 1) { this.finalizar(); return; }
    this.indice.update((n) => n + 1);
    this.seleccion.set(null);
    this.segundos.set(60);
  }
  private iniciarReloj(): void {
    this.detenerReloj();
    this.temporizador = setInterval(() => {
      if (this.segundos() <= 1) {
        const nuevas = [...this.respuestas()];
        nuevas[this.indice()] = this.seleccion();
        this.respuestas.set(nuevas);
        this.finalizar();
      } else this.segundos.update((n) => n - 1);
    }, 1000);
  }
  private finalizar(): void { this.terminado.set(true); this.detenerReloj(); }
  private detenerReloj(): void { if (this.temporizador) clearInterval(this.temporizador); this.temporizador = undefined; }
  formatoTiempo(): string { return '00:' + String(this.segundos()).padStart(2, '0'); }
  volver(): void {
    if (this.curso) this.nav.navigateBack(['/curso', this.curso.id]);
    else this.nav.navigateBack('/tabs/cursos');
  }
}
