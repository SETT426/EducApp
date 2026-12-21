import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon, IonButton, IonProgressBar,
  AlertController,
} from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';
import { ProgresoService } from '../../services/progreso.service';
import { AnilloComponent } from '../../shared/anillo.component';

interface Logro {
  titulo: string;
  detalle: string;
  icono: string;
  logrado: boolean;
}

@Component({
  selector: 'app-progreso',
  templateUrl: 'progreso.page.html',
  styleUrls: ['progreso.page.scss'],
  imports: [
    DecimalPipe, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon, IonButton,
    IonProgressBar, AnilloComponent,
  ],
})
export class ProgresoPage {
  private readonly alertas = inject(AlertController);
  private readonly cursosService = inject(CursosService);

  readonly progreso = inject(ProgresoService);
  readonly cursos = this.cursosService.listar();
  readonly totalLecciones = this.cursosService.totalLecciones();

  avance(): number {
    return this.totalLecciones ? this.progreso.totalCompletadas() / this.totalLecciones : 0;
  }

  /** Altura de cada barra del gráfico semanal, en porcentaje. */
  altura(n: number, maximo: number): number {
    if (n === 0 || maximo === 0) return 6;
    return Math.max(16, (n / maximo) * 100);
  }

  maximoSemana(): number {
    return Math.max(0, ...this.progreso.actividadSemana().map((d) => d.n));
  }

  logros(): Logro[] {
    const hechas = this.progreso.totalCompletadas();
    return [
      { titulo: 'Primer paso', detalle: 'Completa tu primera lección', icono: 'rocket-outline', logrado: hechas >= 1 },
      { titulo: 'A medio camino', detalle: 'Completa la mitad de las lecciones', icono: 'flash-outline', logrado: this.avance() >= 0.5 },
      {
        titulo: 'Curso terminado',
        detalle: 'Completa todas las lecciones de un curso',
        icono: 'ribbon-outline',
        logrado: this.cursos.some((c) => this.progreso.porcentaje(c) === 1),
      },
      { titulo: 'Racha de 3 días', detalle: 'Estudia tres días seguidos', icono: 'flame', logrado: this.progreso.racha() >= 3 },
      { titulo: 'Nivel 3', detalle: 'Llega a 100 XP', icono: 'star', logrado: this.progreso.xp() >= 100 },
      { titulo: 'Retador', detalle: 'Completa un reto del día', icono: 'flash-outline', logrado: this.progreso.retosCompletados() >= 1 },
      { titulo: 'Coleccionista', detalle: 'Aprende 10 tarjetas de estudio', icono: 'albums-outline', logrado: this.progreso.totalTarjetasConocidas() >= 10 },
      {
        titulo: 'Mente brillante',
        detalle: 'Saca el puntaje perfecto en una evaluación',
        icono: 'trophy-outline',
        logrado: this.cursos.some((c) => this.progreso.mejorPuntaje(c.id) === c.preguntas.length),
      },
    ];
  }

  async confirmarReinicio(): Promise<void> {
    const alerta = await this.alertas.create({
      header: 'Borrar progreso',
      message: 'Se borrarán las lecciones completadas, los puntajes, los XP y la racha. Esta acción no se puede deshacer.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Borrar', role: 'destructive', handler: () => this.progreso.reiniciar() },
      ],
    });
    await alerta.present();
  }
}
