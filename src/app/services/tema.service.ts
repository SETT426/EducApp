import { Injectable, signal } from '@angular/core';

const CLAVE = 'educapp-tema-oscuro';

@Injectable({ providedIn: 'root' })
export class TemaService {
  readonly oscuro = signal(this.leer());

  constructor() {
    this.aplicar(this.oscuro());
  }

  alternar(valor: boolean): void {
    this.oscuro.set(valor);
    this.aplicar(valor);
    try {
      localStorage.setItem(CLAVE, valor ? '1' : '0');
    } catch {
      // Sin almacenamiento, el tema solo dura la sesión.
    }
  }

  private aplicar(valor: boolean): void {
    document.documentElement.classList.toggle('ion-palette-dark', valor);
  }

  private leer(): boolean {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado !== null) return guardado === '1';
    } catch {
      // Se usa la preferencia del sistema.
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}
