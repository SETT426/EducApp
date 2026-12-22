import { Injectable, signal } from '@angular/core';

const CLAVE = 'educapp-notas-v1';
type Notas = Record<string, string>;

@Injectable({ providedIn: 'root' })
export class NotasService {
  private readonly notas = signal<Notas>(this.cargar());

  obtener(cursoId: string, leccionId: string): string {
    return this.notas()[cursoId + '::' + leccionId] ?? '';
  }

  guardar(cursoId: string, leccionId: string, contenido: string): void {
    const clave = cursoId + '::' + leccionId;
    const nuevo = { ...this.notas(), [clave]: contenido };
    this.notas.set(nuevo);
    try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)); } catch { /* Disponible durante la sesión. */ }
  }

  private cargar(): Notas {
    try { return JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Notas; }
    catch { return {}; }
  }
}
