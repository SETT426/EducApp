import { Injectable, computed, effect, signal } from '@angular/core';

export const AVATARES = [
  'linear-gradient(135deg, #3b5bdb, #7048e8)',
  'linear-gradient(135deg, #e8590c, #f59f00)',
  'linear-gradient(135deg, #0c8599, #2f9e44)',
  'linear-gradient(135deg, #d6336c, #f06595)',
  'linear-gradient(135deg, #1d2b4f, #3a56a5)',
];

const CLAVE = 'educapp-perfil';

interface Datos {
  nombre: string;
  metaDiaria: number;
  animaciones: boolean;
  avatar: number;
  bienvenidaVista: boolean;
}

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly inicial0 = this.leer();

  readonly nombre = signal(this.inicial0.nombre);
  readonly metaDiaria = signal(this.inicial0.metaDiaria);
  readonly animaciones = signal(this.inicial0.animaciones);
  readonly avatar = signal(this.inicial0.avatar);
  readonly bienvenidaVista = signal(this.inicial0.bienvenidaVista);

  readonly inicial = computed(() => (this.nombre().trim().charAt(0) || 'E').toUpperCase());
  readonly gradiente = computed(() => AVATARES[this.avatar()] ?? AVATARES[0]);

  constructor() {
    effect(() => {
      const datos: Datos = {
        nombre: this.nombre(),
        metaDiaria: this.metaDiaria(),
        animaciones: this.animaciones(),
        avatar: this.avatar(),
        bienvenidaVista: this.bienvenidaVista(),
      };
      document.documentElement.classList.toggle('sin-animaciones', !datos.animaciones);
      try {
        localStorage.setItem(CLAVE, JSON.stringify(datos));
      } catch {
        // Sin almacenamiento, el perfil solo dura la sesión.
      }
    });
  }

  cambiarMeta(valor: unknown): void {
    if (typeof valor === 'number') this.metaDiaria.set(valor);
  }

  private leer(): Datos {
    const base: Datos = { nombre: '', metaDiaria: 1, animaciones: true, avatar: 0, bienvenidaVista: false };
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) return { ...base, ...(JSON.parse(guardado) as Partial<Datos>) };
    } catch {
      // Se usan los valores por defecto.
    }
    return base;
  }
}
