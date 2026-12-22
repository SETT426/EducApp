import { Injectable, signal } from '@angular/core';

const CLAVE_MODO = 'educapp-tema-oscuro';
const CLAVE_TEMA = 'educapp-tema-v2';

export interface PaletaEducApp {
  nombre: string;
  acento: string;
  secundario: string;
  fondoClaro: string;
  fondoOscuro: string;
}

export const PALETAS_EDUCAPP: PaletaEducApp[] = [
  { nombre: 'Azul noche', acento: '#4778e8', secundario: '#8eb5ff', fondoClaro: '#edf3ff', fondoOscuro: '#101a30' },
  { nombre: 'Verde bosque', acento: '#32a879', secundario: '#8be0bd', fondoClaro: '#edf9f3', fondoOscuro: '#10251e' },
  { nombre: 'Violeta', acento: '#9a75ed', secundario: '#c4aaff', fondoClaro: '#f5f0ff', fondoOscuro: '#211735' },
  { nombre: 'Grafito', acento: '#e49a45', secundario: '#f4c27d', fondoClaro: '#f5f5f6', fondoOscuro: '#191b20' },
  { nombre: 'Rosa', acento: '#e45b91', secundario: '#ffabc9', fondoClaro: '#fff1f6', fondoOscuro: '#2b1721' },
  { nombre: 'Océano', acento: '#22a6bd', secundario: '#82dce8', fondoClaro: '#eaf8fb', fondoOscuro: '#10252c' },
];

@Injectable({ providedIn: 'root' })
export class TemaService {
  readonly oscuro = signal(this.leerModo());
  readonly paleta = signal<PaletaEducApp>(this.leerPaleta());

  constructor() {
    this.aplicar();
  }

  alternar(valor: boolean): void {
    this.oscuro.set(valor);
    try { localStorage.setItem(CLAVE_MODO, valor ? '1' : '0'); } catch {}
    this.aplicar();
  }

  elegirPaleta(paleta: PaletaEducApp): void {
    this.paleta.set(paleta);
    this.guardar();
    this.aplicar();
  }

  cambiarAcento(acento: string): void {
    if (!/^#[0-9a-fA-F]{6}$/.test(acento)) return;
    this.paleta.update(p => ({ ...p, acento }));
    this.guardar();
    this.aplicar();
  }

  cambiarSecundario(secundario: string): void {
    if (!/^#[0-9a-fA-F]{6}$/.test(secundario)) return;
    this.paleta.update(p => ({ ...p, secundario }));
    this.guardar();
    this.aplicar();
  }

  restablecer(): void {
    this.paleta.set(PALETAS_EDUCAPP[0]);
    this.oscuro.set(false);
    this.guardar();
    try { localStorage.setItem(CLAVE_MODO, '0'); } catch {}
    this.aplicar();
  }

  private aplicar(): void {
    const root = document.documentElement;
    const p = this.paleta();
    const fondo = this.oscuro() ? p.fondoOscuro : p.fondoClaro;
    const superficie = this.oscuro() ? this.ajustar(p.fondoOscuro, 1.12) : '#ffffff';
    const texto = this.oscuro() ? '#f3f5fb' : '#202638';
    const acento = this.oscuro() ? this.aclarar(p.acento) : p.acento;
    const secundario = this.oscuro() ? this.aclarar(p.secundario) : p.secundario;
    root.classList.toggle('ion-palette-dark', this.oscuro());
    root.style.colorScheme = this.oscuro() ? 'dark' : 'light';
    root.style.setProperty('--ion-background-color', fondo);
    root.style.setProperty('--ion-background-color-rgb', this.rgb(fondo));
    root.style.setProperty('--ion-card-background', superficie);
    root.style.setProperty('--ion-item-background', superficie);
    root.style.setProperty('--ion-toolbar-background', fondo);
    root.style.setProperty('--ion-tab-bar-background', superficie);
    root.style.setProperty('--ion-text-color', texto);
    root.style.setProperty('--ion-text-color-rgb', this.rgb(texto));
    root.style.setProperty('--ion-border-color', this.oscuro() ? '#344057' : '#dfe5ef');
    this.setColor('primary', acento);
    this.setColor('secondary', secundario);
    root.style.setProperty('--marca-1', p.fondoOscuro);
    root.style.setProperty('--marca-2', p.acento);
    root.style.setProperty('--radio-tarjeta', '22px');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fondo);
  }

  private setColor(nombre: string, color: string): void {
    const root = document.documentElement;
    const contraste = this.luminancia(color) > 0.42 ? '#172033' : '#ffffff';
    root.style.setProperty(`--ion-color-${nombre}`, color);
    root.style.setProperty(`--ion-color-${nombre}-rgb`, this.rgb(color));
    root.style.setProperty(`--ion-color-${nombre}-contrast`, contraste);
    root.style.setProperty(`--ion-color-${nombre}-contrast-rgb`, this.rgb(contraste));
    root.style.setProperty(`--ion-color-${nombre}-shade`, this.ajustar(color, .88));
    root.style.setProperty(`--ion-color-${nombre}-tint`, this.ajustar(color, 1.12));
  }

  private rgb(hex: string): string {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }
  private luminancia(hex: string): number {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => v / 255);
    return .2126*c[0] + .7152*c[1] + .0722*c[2];
  }
  private ajustar(hex: string, factor: number): string {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v*factor))));
    return '#' + c.map(v => v.toString(16).padStart(2,'0')).join('');
  }
  private aclarar(hex: string): string { return this.ajustar(hex, 1.35); }

  private guardar(): void {
    try { localStorage.setItem(CLAVE_TEMA, JSON.stringify({ paleta: this.paleta().nombre, acento: this.paleta().acento, secundario: this.paleta().secundario })); } catch {}
  }
  private leerPaleta(): PaletaEducApp {
    try {
      const guardado = localStorage.getItem(CLAVE_TEMA);
      if (guardado) {
        const d = JSON.parse(guardado);
        const base = PALETAS_EDUCAPP.find(p => p.nombre === d.paleta) ?? PALETAS_EDUCAPP[0];
        return { ...base, acento: d.acento ?? base.acento, secundario: d.secundario ?? base.secundario };
      }
    } catch {}
    return PALETAS_EDUCAPP[0];
  }
  private leerModo(): boolean {
    try {
      const v = localStorage.getItem(CLAVE_MODO);
      if (v !== null) return v === '1';
      const nuevo = localStorage.getItem(CLAVE_TEMA);
      if (nuevo) return JSON.parse(nuevo).modo === 'oscuro';
    } catch {}
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}