import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  statsChartOutline,
  settingsOutline,
  informationCircleOutline,
  checkmarkCircle,
  closeCircle,
  ellipseOutline,
  timeOutline,
  bookOutline,
  trophyOutline,
  ribbonOutline,
  refreshOutline,
  trashOutline,
  codeSlashOutline,
  globeOutline,
  calculatorOutline,
  leafOutline,
  chevronForwardOutline,
  helpCircleOutline,
  arrowForward,
  arrowBack,
  moonOutline,
  sunnyOutline,
  searchOutline,
  sparklesOutline,
  lockClosedOutline,
  rocketOutline,
  schoolOutline,
  flashOutline,
  flame,
  bulbOutline,
  heart,
  heartOutline,
  ellipsisHorizontal,
  albumsOutline,
  play,
  star,
  medalOutline,
  trendingUpOutline,
  checkmarkDoneOutline,
  swapHorizontalOutline,
  diamondOutline,
  compassOutline,
  languageOutline,
  flagOutline,
  timerOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { PerfilService } from './services/perfil.service';
import { TemaService } from './services/tema.service';

@Component({
  selector: 'app-root',
  template: `
    <ion-app>
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  // Al crearse el servicio se aplica el tema guardado (claro u oscuro).
  private readonly tema = inject(TemaService);
  private readonly perfil = inject(PerfilService);

  constructor() {
    addIcons({
      homeOutline,
      statsChartOutline,
      settingsOutline,
      informationCircleOutline,
      checkmarkCircle,
      closeCircle,
      ellipseOutline,
      timeOutline,
      bookOutline,
      trophyOutline,
      ribbonOutline,
      refreshOutline,
      trashOutline,
      codeSlashOutline,
      globeOutline,
      calculatorOutline,
      leafOutline,
      chevronForwardOutline,
      helpCircleOutline,
      arrowForward,
      arrowBack,
      moonOutline,
      sunnyOutline,
      searchOutline,
      sparklesOutline,
      lockClosedOutline,
      rocketOutline,
      schoolOutline,
      flashOutline,
      flame,
      bulbOutline,
      heart,
      heartOutline,
      ellipsisHorizontal,
      albumsOutline,
      play,
      star,
      medalOutline,
      trendingUpOutline,
      checkmarkDoneOutline,
      swapHorizontalOutline,
      diamondOutline,
      compassOutline,
      languageOutline,
      flagOutline,
      timerOutline,
      documentTextOutline,
    });
  }
}
