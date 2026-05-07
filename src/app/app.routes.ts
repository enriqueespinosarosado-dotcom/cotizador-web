import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/inicio/inicio.component').then(m => m.InicioComponent)
  },
  {
    path: 'historial',
    loadComponent: () =>
      import('./features/historial/historial.component').then(m => m.HistorialComponent)
  },
  {
    path: 'cotizacion/nueva',
    loadComponent: () =>
      import('./features/cotizacion-editor/cotizacion-editor.component').then(
        m => m.CotizacionEditorComponent
      )
  },
  {
    path: 'cotizacion/:id',
    loadComponent: () =>
      import('./features/cotizacion-editor/cotizacion-editor.component').then(
        m => m.CotizacionEditorComponent
      )
  },
  { path: '**', redirectTo: '' }
];
