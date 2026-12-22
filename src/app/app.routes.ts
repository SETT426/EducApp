import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { PerfilService } from './services/perfil.service';

/** Si la persona no ha visto la bienvenida, se la mostramos antes de entrar a la app. */
const requiereBienvenida: CanActivateFn = () =>
  inject(PerfilService).bienvenidaVista() || inject(Router).createUrlTree(['/bienvenida']);

export const routes: Routes = [
  { path: '', redirectTo: 'tabs/cursos', pathMatch: 'full' },
  {
    path: 'bienvenida',
    loadComponent: () => import('./pages/bienvenida/bienvenida.page').then((m) => m.BienvenidaPage),
  },
  {
    path: 'tabs',
    canActivate: [requiereBienvenida],
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'cursos', loadComponent: () => import('./pages/cursos/cursos.page').then((m) => m.CursosPage) },
      { path: 'explorar', loadComponent: () => import('./pages/explorar/explorar.page').then((m) => m.ExplorarPage) },
      { path: 'progreso', loadComponent: () => import('./pages/progreso/progreso.page').then((m) => m.ProgresoPage) },
      { path: 'ajustes', loadComponent: () => import('./pages/ajustes/ajustes.page').then((m) => m.AjustesPage) },
      { path: '', redirectTo: 'cursos', pathMatch: 'full' },
    ],
  },
  { path: 'curso/:id', loadComponent: () => import('./pages/curso/curso.page').then((m) => m.CursoPage) },
  {
    path: 'leccion/:cursoId/:leccionId',
    loadComponent: () => import('./pages/leccion/leccion.page').then((m) => m.LeccionPage),
  },
  { path: 'tarjetas/:id', loadComponent: () => import('./pages/tarjetas/tarjetas.page').then((m) => m.TarjetasPage) },
  { path: 'quiz/:id', loadComponent: () => import('./pages/quiz/quiz.page').then((m) => m.QuizPage) },
  { path: 'simulacro/:id', loadComponent: () => import('./pages/simulacro/simulacro.page').then((m) => m.SimulacroPage) },
  { path: '**', redirectTo: 'tabs/cursos' },
];
