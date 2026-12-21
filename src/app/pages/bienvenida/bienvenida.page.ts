import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, IonButton, IonIcon, IonInput, NavController } from '@ionic/angular/standalone';
import { AVATARES, PerfilService } from '../../services/perfil.service';

@Component({
  selector: 'app-bienvenida',
  templateUrl: 'bienvenida.page.html',
  styleUrls: ['bienvenida.page.scss'],
  imports: [IonContent, IonButton, IonIcon, IonInput],
})
export class BienvenidaPage {
  private readonly nav = inject(NavController);

  readonly perfil = inject(PerfilService);
  readonly avatares = AVATARES;
  readonly metas = [1, 2, 3];
  readonly pasos = [0, 1, 2];

  readonly paso = signal(0);
  readonly puedeSeguir = computed(() => this.paso() !== 1 || this.perfil.nombre().trim().length > 0);

  readonly ventajas = [
    { icono: 'school-outline', texto: '6 cursos con lecciones cortas' },
    { icono: 'albums-outline', texto: 'Tarjetas de estudio y glosario' },
    { icono: 'flame', texto: 'Retos diarios, XP y rachas' },
  ];

  cambiarNombre(valor: string | null | undefined): void {
    this.perfil.nombre.set(valor ?? '');
  }

  siguiente(): void {
    if (!this.puedeSeguir()) return;
    if (this.paso() < 2) {
      this.paso.update((p) => p + 1);
    } else {
      this.empezar();
    }
  }

  atras(): void {
    if (this.paso() > 0) this.paso.update((p) => p - 1);
  }

  empezar(): void {
    this.perfil.bienvenidaVista.set(true);
    this.nav.navigateRoot('/tabs/cursos');
  }
}
