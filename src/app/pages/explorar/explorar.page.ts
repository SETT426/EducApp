import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon, IonSearchbar, IonList,
  IonListHeader, IonLabel, IonItem, IonAccordionGroup, IonAccordion, IonChip,
} from '@ionic/angular/standalone';
import { Categoria } from '../../models/curso.model';
import { CursosService } from '../../services/cursos.service';

type CategoriaFiltro = 'Todas' | Categoria;

interface EntradaGlosario {
  termino: string;
  definicion: string;
  cursoId: string;
  cursoTitulo: string;
  color: string;
}

@Component({
  selector: 'app-explorar',
  templateUrl: 'explorar.page.html',
  styleUrls: ['explorar.page.scss'],
  imports: [
    RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonIcon, IonSearchbar, IonList,
    IonListHeader, IonLabel, IonItem, IonAccordionGroup, IonAccordion, IonChip,
  ],
})
export class ExplorarPage {
  private readonly cursosService = inject(CursosService);

  readonly categorias: CategoriaFiltro[] = ['Todas', 'Tecnología', 'Ciencias', 'Idiomas', 'Sociedad', 'Educación'];
  readonly categoria = signal<CategoriaFiltro>('Todas');
  readonly busqueda = signal('');

  readonly cursos = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.categoria();
    return this.cursosService.listar().filter((curso) => {
      const coincideCategoria = categoria === 'Todas' || curso.categoria === categoria;
      const coincideTexto =
        !texto || curso.titulo.toLowerCase().includes(texto) || curso.descripcion.toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  });

  readonly terminos = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.categoria();
    const entradas: EntradaGlosario[] = [];
    for (const curso of this.cursosService.listar()) {
      if (categoria !== 'Todas' && curso.categoria !== categoria) continue;
      for (const t of curso.glosario) {
        const coincide =
          !texto || t.termino.toLowerCase().includes(texto) || t.definicion.toLowerCase().includes(texto);
        if (coincide) {
          entradas.push({
            termino: t.termino,
            definicion: t.definicion,
            cursoId: curso.id,
            cursoTitulo: curso.titulo,
            color: curso.color,
          });
        }
      }
    }
    return entradas.sort((a, b) => a.termino.localeCompare(b.termino, 'es'));
  });

  buscar(valor: string | null | undefined): void {
    this.busqueda.set(valor ?? '');
  }

  totalTerminos(): number {
    return this.cursosService.listar().reduce((suma, c) => suma + c.glosario.length, 0);
  }
}
