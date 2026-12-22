import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonCard,
  IonButton, IonIcon, IonChip, IonLabel, IonProgressBar, IonTextarea, NavController, ToastController,
} from '@ionic/angular/standalone';
import { CursosService } from '../../services/cursos.service';
import { ProgresoService } from '../../services/progreso.service';
import { NotasService } from '../../services/notas.service';

@Component({
  selector: 'app-leccion',
  templateUrl: 'leccion.page.html',
  styleUrls: ['leccion.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonFooter, IonCard,
    IonButton, IonIcon, IonChip, IonLabel, IonProgressBar, IonTextarea,
  ],
})
export class LeccionPage {
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);
  private readonly ruta = inject(ActivatedRoute).snapshot.paramMap;

  readonly progreso = inject(ProgresoService);
  readonly notas = inject(NotasService);
  readonly curso = inject(CursosService).obtener(this.ruta.get('cursoId'));
  readonly nota = this.curso && this.ruta.get('leccionId') ? this.notas.obtener(this.curso.id, this.ruta.get('leccionId')!) : '';
  readonly indice = this.curso?.lecciones.findIndex((l) => l.id === this.ruta.get('leccionId')) ?? -1;
  readonly leccion = this.curso && this.indice >= 0 ? this.curso.lecciones[this.indice] : undefined;
  readonly anterior = this.curso && this.indice > 0 ? this.curso.lecciones[this.indice - 1] : undefined;
  readonly siguiente = this.curso && this.indice >= 0 ? this.curso.lecciones[this.indice + 1] : undefined;
  readonly total = this.curso?.lecciones.length ?? 0;

  constructor() {
    if (this.curso && this.leccion) this.progreso.guardarUltimaLeccion(this.curso.id, this.leccion.id);
  }

  guardarNota(valor: string): void {
    if (this.curso && this.leccion) this.notas.guardar(this.curso.id, this.leccion.id, valor);
  }

  irAnterior(): void {
    if (this.curso && this.anterior) {
      this.nav.navigateBack(['/leccion', this.curso.id, this.anterior.id]);
    }
  }

  async continuar(): Promise<void> {
    if (!this.curso || !this.leccion) return;
    this.progreso.guardarUltimaLeccion(this.curso.id, this.leccion.id);

    const nivelAntes = this.progreso.nivel();
    const eraNueva = this.progreso.completarLeccion(this.curso.id, this.leccion.id);
    const subio = this.progreso.nivel() > nivelAntes;

    if (eraNueva) {
      const aviso = await this.toasts.create({
        message: subio ? `¡Subiste al nivel ${this.progreso.nivel()}!` : 'Lección completada: +10 XP',
        duration: 1800,
        position: 'top',
        color: subio ? 'secondary' : 'success',
        icon: subio ? 'trophy-outline' : 'checkmark-circle',
      });
      void aviso.present();
    }

    if (this.siguiente) {
      this.nav.navigateForward(['/leccion', this.curso.id, this.siguiente.id]);
    } else {
      this.nav.navigateForward(['/quiz', this.curso.id]);
    }
  }
}
