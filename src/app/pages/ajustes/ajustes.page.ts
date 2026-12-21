import { Component, inject } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonIcon,
  IonToggle, IonInput, IonRange, IonAccordionGroup, IonAccordion, IonNote, IonCard, NavController,
} from '@ionic/angular/standalone';
import { AVATARES, PerfilService } from '../../services/perfil.service';
import { TemaService } from '../../services/tema.service';

@Component({
  selector: 'app-ajustes',
  templateUrl: 'ajustes.page.html',
  styleUrls: ['ajustes.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonIcon,
    IonToggle, IonInput, IonRange, IonAccordionGroup, IonAccordion, IonNote, IonCard,
  ],
})
export class AjustesPage {
  private readonly nav = inject(NavController);

  readonly tema = inject(TemaService);
  readonly perfil = inject(PerfilService);
  readonly avatares = AVATARES;

  readonly tecnologias = [
    { nombre: 'Ionic Framework 8', detalle: 'Componentes de interfaz con estilo iOS' },
    { nombre: 'Angular 20', detalle: 'Componentes standalone y signals' },
    { nombre: 'TypeScript', detalle: 'Lenguaje del proyecto' },
    { nombre: 'Node.js 24', detalle: 'Entorno para instalar y ejecutar la app' },
  ];

  cambiarNombre(valor: string | null | undefined): void {
    this.perfil.nombre.set(valor ?? '');
  }

  repetirBienvenida(): void {
    this.perfil.bienvenidaVista.set(false);
    this.nav.navigateRoot('/bienvenida');
  }
}
