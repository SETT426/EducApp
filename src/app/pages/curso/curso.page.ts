import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonCard,
  IonIcon, IonButton, IonChip, IonLabel, IonProgressBar, NavController, ActionSheetController, IonList,
  IonAccordionGroup, IonAccordion, IonItem,
} from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';
import { ProgresoService } from '../../services/progreso.service';

@Component({
  selector: 'app-curso',
  templateUrl: 'curso.page.html',
  styleUrls: ['curso.page.scss'],
  imports: [
    DecimalPipe, RouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent,
    IonFooter, IonCard, IonIcon, IonButton, IonChip, IonLabel, IonProgressBar, IonList, IonAccordionGroup,
    IonAccordion, IonItem,
  ],
})
export class CursoPage {
  private readonly nav = inject(NavController);
  private readonly cursos = inject(CursosService);
  private readonly hojas = inject(ActionSheetController);

  readonly progreso = inject(ProgresoService);
  readonly curso = this.cursos.obtener(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  readonly minutos = this.curso ? this.cursos.minutos(this.curso) : 0;
  readonly totalTarjetas = this.curso ? this.cursos.totalTarjetas(this.curso) : 0;

  etiqueta(): string {
    if (!this.curso) return '';
    const avance = this.progreso.porcentaje(this.curso);
    if (avance === 0) return 'Empezar curso';
    if (avance < 1) return 'Continuar';
    return 'Hacer la evaluación';
  }

  empezar(): void {
    if (!this.curso) return;
    const pendiente = this.progreso.siguientePendiente(this.curso);
    if (pendiente) {
      this.nav.navigateForward(['/leccion', this.curso.id, pendiente.id]);
    } else {
      this.nav.navigateForward(['/quiz', this.curso.id]);
    }
  }

  irASimulacro(): void {
    if (this.curso) this.nav.navigateForward(['/simulacro', this.curso.id]);
  }

  irATarjetas(): void {
    if (this.curso) this.nav.navigateForward(['/tarjetas', this.curso.id]);
  }

  alternarFavorito(): void {
    if (this.curso) this.progreso.alternarFavorito(this.curso.id);
  }

  async opciones(): Promise<void> {
    const curso = this.curso;
    if (!curso) return;
    const hoja = await this.hojas.create({
      header: curso.titulo,
      buttons: [
        {
          text: this.progreso.esFavorito(curso.id) ? 'Quitar de favoritos' : 'Añadir a favoritos',
          icon: 'heart-outline',
          handler: () => this.progreso.alternarFavorito(curso.id),
        },
        { text: 'Estudiar con tarjetas', icon: 'albums-outline', handler: () => this.irATarjetas() },
        {
          text: 'Reiniciar este curso',
          role: 'destructive',
          icon: 'refresh-outline',
          handler: () => this.progreso.reiniciarCurso(curso.id),
        },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await hoja.present();
  }
}
