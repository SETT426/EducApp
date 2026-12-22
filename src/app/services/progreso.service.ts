import { Injectable, signal } from '@angular/core';
import { Curso, Leccion } from '../models/curso.model';

interface Estado {
  lecciones: Record<string, string[]>;
  puntajes: Record<string, number>;
  xp: number;
  racha: number;
  ultimaFecha: string | null;
  hoy: { fecha: string; n: number };
  favoritos: string[];
  conocidas: Record<string, number[]>;
  actividad: Record<string, number>;
  ultimoReto: string | null;
  retos: number;
  ultimaLeccion?: { cursoId: string; leccionId: string } | null;
}

const CLAVE = 'educapp-progreso';
const XP_NIVEL = 50;
const XP_LECCION = 10;
const XP_ACIERTO = 5;
const XP_BONO_RETO = 10;
const TITULOS = ['Aprendiz', 'Explorador', 'Estudioso', 'Experto', 'Maestro'];

const vacio = (): Estado => ({
  lecciones: {},
  puntajes: {},
  xp: 0,
  racha: 0,
  ultimaFecha: null,
  hoy: { fecha: '', n: 0 },
  favoritos: [],
  conocidas: {},
  actividad: {},
  ultimoReto: null,
  retos: 0,
});

/** Fecha local en formato AAAA-MM-DD; el desfase se da en días. */
function fechaLocal(desfase = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + desfase);
  return d.toLocaleDateString('en-CA');
}

@Injectable({ providedIn: 'root' })
export class ProgresoService {
  private readonly estado = signal<Estado>(this.cargar());

  // ---------- Lecciones ----------
  guardarUltimaLeccion(cursoId: string, leccionId: string): void {
    this.guardar({ ...this.estado(), ultimaLeccion: { cursoId, leccionId } });
  }

  ultimaLeccion(): { cursoId: string; leccionId: string } | null {
    return this.estado().ultimaLeccion ?? null;
  }

  leccionCompletada(cursoId: string, leccionId: string): boolean {
    return (this.estado().lecciones[cursoId] ?? []).includes(leccionId);
  }

  /** Devuelve true si la lección era nueva (y por eso suma XP). */
  completarLeccion(cursoId: string, leccionId: string): boolean {
    if (this.leccionCompletada(cursoId, leccionId)) return false;
    const actual = this.estado();
    const previas = actual.lecciones[cursoId] ?? [];
    this.guardar(
      this.conActividad(
        {
          ...actual,
          xp: actual.xp + XP_LECCION,
          lecciones: { ...actual.lecciones, [cursoId]: [...previas, leccionId] },
        },
        true,
      ),
    );
    return true;
  }

  siguientePendiente(curso: Curso): Leccion | undefined {
    return curso.lecciones.find((l) => !this.leccionCompletada(curso.id, l.id));
  }

  porcentaje(curso: Curso): number {
    const hechas = (this.estado().lecciones[curso.id] ?? []).length;
    return curso.lecciones.length ? hechas / curso.lecciones.length : 0;
  }

  totalCompletadas(): number {
    return Object.values(this.estado().lecciones).reduce((suma, l) => suma + l.length, 0);
  }

  // ---------- Evaluaciones ----------
  mejorPuntaje(cursoId: string): number | null {
    return this.estado().puntajes[cursoId] ?? null;
  }

  /** Devuelve los XP ganados con este intento (solo cuenta la mejora sobre el mejor puntaje). */
  guardarPuntaje(cursoId: string, puntaje: number): number {
    const actual = this.estado();
    const mejor = actual.puntajes[cursoId];
    if (mejor !== undefined && puntaje <= mejor) return 0;
    const ganado = (puntaje - (mejor ?? 0)) * XP_ACIERTO;
    this.guardar(
      this.conActividad(
        { ...actual, xp: actual.xp + ganado, puntajes: { ...actual.puntajes, [cursoId]: puntaje } },
        false,
      ),
    );
    return ganado;
  }

  evaluacionesHechas(): number {
    return Object.keys(this.estado().puntajes).length;
  }

  // ---------- Reto diario ----------
  retoHecho(): boolean {
    return this.estado().ultimoReto === fechaLocal();
  }

  retosCompletados(): number {
    return this.estado().retos;
  }

  /** Los XP del reto se ganan una sola vez al día. Devuelve los XP ganados. */
  completarReto(aciertos: number, total: number): number {
    const actual = this.estado();
    const hoy = fechaLocal();
    if (actual.ultimoReto === hoy) return 0;
    const ganado = aciertos * XP_ACIERTO + (aciertos === total ? XP_BONO_RETO : 0);
    this.guardar(
      this.conActividad({ ...actual, xp: actual.xp + ganado, ultimoReto: hoy, retos: actual.retos + 1 }, false),
    );
    return ganado;
  }

  // ---------- XP, nivel y racha ----------
  xp(): number {
    return this.estado().xp;
  }

  nivel(): number {
    return Math.floor(this.estado().xp / XP_NIVEL) + 1;
  }

  tituloNivel(): string {
    return TITULOS[Math.min(this.nivel() - 1, TITULOS.length - 1)];
  }

  progresoNivel(): number {
    return (this.estado().xp % XP_NIVEL) / XP_NIVEL;
  }

  xpParaSiguiente(): number {
    return XP_NIVEL - (this.estado().xp % XP_NIVEL);
  }

  racha(): number {
    const { ultimaFecha, racha } = this.estado();
    return ultimaFecha === fechaLocal() || ultimaFecha === fechaLocal(-1) ? racha : 0;
  }

  leccionesHoy(): number {
    const { hoy } = this.estado();
    return hoy.fecha === fechaLocal() ? hoy.n : 0;
  }

  /** Actividad de los últimos 7 días (la de hoy va al final). */
  actividadSemana(): { dia: string; n: number; hoy: boolean }[] {
    const letras = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    const actividad = this.estado().actividad;
    return Array.from({ length: 7 }, (_, i) => {
      const desfase = i - 6;
      const d = new Date();
      d.setDate(d.getDate() + desfase);
      return { dia: letras[d.getDay()], n: actividad[d.toLocaleDateString('en-CA')] ?? 0, hoy: desfase === 0 };
    });
  }

  // ---------- Favoritos ----------
  esFavorito(cursoId: string): boolean {
    return this.estado().favoritos.includes(cursoId);
  }

  alternarFavorito(cursoId: string): void {
    const actual = this.estado();
    const favoritos = actual.favoritos.includes(cursoId)
      ? actual.favoritos.filter((id) => id !== cursoId)
      : [...actual.favoritos, cursoId];
    this.guardar({ ...actual, favoritos });
  }

  // ---------- Tarjetas de estudio ----------
  tarjetasConocidas(cursoId: string): number[] {
    return this.estado().conocidas[cursoId] ?? [];
  }

  tarjetaConocida(cursoId: string, indice: number): boolean {
    return this.tarjetasConocidas(cursoId).includes(indice);
  }

  totalTarjetasConocidas(): number {
    return Object.values(this.estado().conocidas).reduce((suma, l) => suma + l.length, 0);
  }

  marcarTarjeta(cursoId: string, indice: number, sabe: boolean): void {
    const actual = this.estado();
    const sin = (actual.conocidas[cursoId] ?? []).filter((i) => i !== indice);
    const nuevas = sabe ? [...sin, indice] : sin;
    this.guardar({ ...actual, conocidas: { ...actual.conocidas, [cursoId]: nuevas } });
  }

  // ---------- Reinicios ----------
  reiniciarCurso(cursoId: string): void {
    const actual = this.estado();
    const lecciones = { ...actual.lecciones };
    const puntajes = { ...actual.puntajes };
    const conocidas = { ...actual.conocidas };
    delete lecciones[cursoId];
    delete puntajes[cursoId];
    delete conocidas[cursoId];
    this.guardar({ ...actual, lecciones, puntajes, conocidas });
  }

  reiniciar(): void {
    this.guardar(vacio());
  }

  // ---------- Internos ----------
  private conActividad(e: Estado, leccion: boolean): Estado {
    const hoy = fechaLocal();
    let racha = e.racha;
    if (e.ultimaFecha !== hoy) {
      racha = e.ultimaFecha === fechaLocal(-1) ? e.racha + 1 : 1;
    }
    const nHoy = (e.hoy.fecha === hoy ? e.hoy.n : 0) + (leccion ? 1 : 0);
    return {
      ...e,
      racha,
      ultimaFecha: hoy,
      hoy: { fecha: hoy, n: nHoy },
      actividad: { ...e.actividad, [hoy]: (e.actividad[hoy] ?? 0) + 1 },
    };
  }

  private guardar(nuevo: Estado): void {
    this.estado.set(nuevo);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(nuevo));
    } catch {
      // Si el navegador bloquea el almacenamiento, el progreso solo dura la sesión.
    }
  }

  private cargar(): Estado {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) return { ...vacio(), ...(JSON.parse(guardado) as Partial<Estado>) };
    } catch {
      // Se usa el estado vacío.
    }
    return vacio();
  }
}
