import { Injectable } from '@angular/core';
import { CURSOS } from '../data/cursos.data';
import { Curso, Pregunta } from '../models/curso.model';

const PREGUNTAS_RETO = 5;

@Injectable({ providedIn: 'root' })
export class CursosService {
  private readonly cursos: Curso[] = CURSOS;
  private reto: { fecha: string; curso: Curso } | null = null;

  listar(): Curso[] {
    return this.cursos;
  }

  /** El id especial "reto" devuelve el reto del día; cualquier otro id busca un curso. */
  obtener(id: string | null): Curso | undefined {
    if (id === 'reto') return this.retoDelDia();
    return this.cursos.find((c) => c.id === id);
  }

  minutos(curso: Curso): number {
    return curso.lecciones.reduce((suma, l) => suma + l.minutos, 0);
  }

  totalLecciones(): number {
    return this.cursos.reduce((suma, c) => suma + c.lecciones.length, 0);
  }

  /** Las tarjetas de estudio salen de las preguntas y de los términos del glosario. */
  totalTarjetas(curso: Curso): number {
    return curso.preguntas.length + curso.glosario.length;
  }

  /** Preguntas mezcladas de todos los cursos; son las mismas durante todo el día. */
  retoDelDia(): Curso {
    const fecha = new Date().toLocaleDateString('en-CA');
    if (this.reto?.fecha === fecha) return this.reto.curso;

    let semilla = Array.from(fecha).reduce((suma, c) => (suma * 31 + c.charCodeAt(0)) % 2147483647, 7);
    const azar = (): number => {
      semilla = (semilla * 48271) % 2147483647;
      return semilla / 2147483647;
    };

    const todas: Pregunta[] = this.cursos.flatMap((c) => c.preguntas);
    for (let i = todas.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [todas[i], todas[j]] = [todas[j], todas[i]];
    }

    const curso: Curso = {
      id: 'reto',
      titulo: 'Reto del día',
      descripcion: 'Preguntas mezcladas de todos los cursos.',
      icono: 'flash-outline',
      color: '#f76707',
      categoria: 'Educación',
      nivel: 'Básico',
      lecciones: [],
      preguntas: todas.slice(0, PREGUNTAS_RETO),
      glosario: [],
    };
    this.reto = { fecha, curso };
    return curso;
  }
}
