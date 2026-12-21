export type Categoria = 'Tecnología' | 'Ciencias' | 'Idiomas' | 'Sociedad' | 'Educación';
export type Nivel = 'Básico' | 'Intermedio';

export interface Leccion {
  id: string;
  titulo: string;
  minutos: number;
  contenido: string[];
  clave: string;
  dato?: string;
}

export interface Pregunta {
  texto: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

export interface Termino {
  termino: string;
  definicion: string;
}

export interface Curso {
  id: string;
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;
  categoria: Categoria;
  nivel: Nivel;
  lecciones: Leccion[];
  preguntas: Pregunta[];
  glosario: Termino[];
}
