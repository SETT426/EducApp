import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon, IonProgressBar, IonSearchbar,
  IonSegment, IonSegmentButton, IonLabel, IonChip, IonButton, IonFab, IonFabButton, IonFabList,
  NavController,
} from '@ionic/angular/standalone';
import { Curso } from '../../models/curso.model';
import { CursosService } from '../../services/cursos.service';
import { PerfilService } from '../../services/perfil.service';
import { ProgresoService } from '../../services/progreso.service';
import { AnilloComponent } from '../../shared/anillo.component';

function normalizar(texto: string): string { return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

type Filtro = 'todos' | 'favoritos' | 'curso' | 'listos';

const CONSEJOS = [
  'Estudiar 10 minutos al día rinde más que una sola sesión larga.',
  'Explica en voz alta lo que aprendiste: si puedes enseñarlo, lo entendiste.',
  'Repasa las tarjetas antes de la evaluación para fijar los conceptos.',
  'Descansa 5 minutos cada 25 de estudio para mantener la atención.',
  'Fallar una pregunta ayuda a aprender: revisa por qué y vuelve a intentarlo.',
  'Mantén tu racha: poco cada día vale más que mucho una sola vez.',
];

@Component({
  selector: 'app-cursos',
  templateUrl: 'cursos.page.html',
  styleUrls: ['cursos.page.scss'],
  imports: [
    DecimalPipe, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon,
    IonProgressBar, IonSearchbar, IonSegment, IonSegmentButton, IonLabel, IonChip, IonButton,
    IonFab, IonFabButton, IonFabList, AnilloComponent,
  ],
})
export class CursosPage {
  private readonly cursosService = inject(CursosService);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);

  readonly progreso = inject(ProgresoService);
  readonly perfil = inject(PerfilService);
  readonly cursos = this.cursosService.listar();
  readonly total = this.cursosService.totalLecciones();
  readonly consejo = CONSEJOS[new Date().getDate() % CONSEJOS.length];

  readonly busqueda = signal('');
  readonly filtro = signal<Filtro>('todos');

  readonly visibles = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    const filtro = this.filtro();
    return this.cursos.filter((curso) => {
      const coincide =
        !texto || normalizar(curso.titulo).includes(texto) || normalizar(curso.descripcion).includes(texto) || curso.lecciones.some((leccion) => normalizar(leccion.titulo).includes(texto));
      const avance = this.progreso.porcentaje(curso);
      const estado =
        filtro === 'todos' ||
        (filtro === 'favoritos' && this.progreso.esFavorito(curso.id)) ||
        (filtro === 'curso' && avance < 1) ||
        (filtro === 'listos' && avance === 1);
      return coincide && estado;
    });
  });


  readonly resultadoLecciones = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    if (!texto) return [];
    return this.cursos.flatMap((curso) => curso.lecciones
      .filter((leccion) => normalizar(leccion.titulo).includes(texto) || normalizar(curso.titulo).includes(texto))
      .map((leccion) => ({ curso, leccion })));
  });

  readonly ultima = computed(() => {
    const guardada = this.progreso.ultimaLeccion();
    if (!guardada) return null;
    const curso = this.cursos.find((item) => item.id === guardada.cursoId);
    const leccion = curso?.lecciones.find((item) => item.id === guardada.leccionId);
    return curso && leccion ? { curso, leccion } : null;
  });

  readonly acciones = [
    { texto: 'Continuar', icono: 'play', color: '#3b5bdb', ir: () => this.continuar() },
    { texto: 'Reto', icono: 'flash-outline', color: '#f76707', ir: () => this.irAlReto() },
    { texto: 'Tarjetas', icono: 'albums-outline', color: '#d6336c', ir: () => this.irATarjetas() },
    { texto: 'Explorar', icono: 'compass-outline', color: '#0c8599', ir: () => this.router.navigateByUrl('/tabs/explorar') },
  ];

  buscar(valor: string | null | undefined): void {
    this.busqueda.set(valor ?? '');
  }

  cambiarFiltro(valor: unknown): void {
    this.filtro.set(valor as Filtro);
  }

  favorito(evento: Event, cursoId: string): void {
    evento.stopPropagation();
    evento.preventDefault();
    this.progreso.alternarFavorito(cursoId);
  }

  avance(): number {
    return this.total ? this.progreso.totalCompletadas() / this.total : 0;
  }

  metaProgreso(): number {
    return Math.min(1, this.progreso.leccionesHoy() / this.perfil.metaDiaria());
  }

  minutos(curso: Curso): number {
    return this.cursosService.minutos(curso);
  }

  proximo(): { curso: Curso; leccion: { id: string; titulo: string } } | null {
    for (const curso of this.cursos) {
      const leccion = this.progreso.siguientePendiente(curso);
      if (leccion) return { curso, leccion };
    }
    return null;
  }

  abrirLeccion(cursoId: string, leccionId: string): void {
    this.nav.navigateForward(['/leccion', cursoId, leccionId]);
  }

  continuar(): void {
    const ultima = this.ultima();
    if (ultima) { this.abrirLeccion(ultima.curso.id, ultima.leccion.id); return; }
    const proximo = this.proximo();
    if (proximo) {
      this.nav.navigateForward(['/leccion', proximo.curso.id, proximo.leccion.id]);
    }
  }

  irATarjetas(): void {
    const curso = this.proximo()?.curso ?? this.cursos[0];
    this.nav.navigateForward(['/tarjetas', curso.id]);
  }

  irAlReto(): void {
    this.nav.navigateForward(['/quiz', 'reto']);
  }
}
