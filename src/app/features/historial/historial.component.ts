import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { CotizacionService } from '../../core/services/cotizacion.service';
import { Cotizacion } from '../../core/models/cotizacion.model';
import { AppBarService } from '../../core/services/app-bar.service';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './historial.component.html',
  styleUrls: ['./historial.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistorialComponent implements OnInit {
  private cotizacionService = inject(CotizacionService);
  private router = inject(Router);
  private appBar = inject(AppBarService);
  private toast = inject(ToastService);

  readonly filtro = signal('');
  readonly cotizaciones = toSignal(this.cotizacionService.cotizaciones$, { initialValue: [] as Cotizacion[] });

  readonly cotizacionesFiltradas = computed(() => {
    const texto = this.filtro().trim().toLowerCase();
    if (!texto) return this.cotizaciones();
    return this.cotizaciones().filter(c =>
      (c.cliente || '').toLowerCase().includes(texto) ||
      (c.folio || '').toLowerCase().includes(texto)
    );
  });

  ngOnInit(): void {
    this.appBar.configurar({
      titulo: 'Historial',
      back: '/',
      acciones: [
        {
          label: 'Nueva cotización',
          icon: 'plus',
          variant: 'primario',
          handler: () => this.router.navigate(['/cotizacion/nueva'])
        }
      ]
    });
  }

  editar(cotizacion: Cotizacion): void {
    if (!cotizacion.id) return;
    this.router.navigate(['/cotizacion', cotizacion.id]);
  }

  async eliminar(cotizacion: Cotizacion): Promise<void> {
    if (!cotizacion.id) return;
    const ok = confirm(`¿Estás seguro de eliminar la cotización ES${cotizacion.folio} de ${cotizacion.cliente}?`);
    if (!ok) return;
    try {
      await this.cotizacionService.eliminar(cotizacion.id);
      this.toast.success('Cotización eliminada');
    } catch (error) {
      console.error('Error al eliminar:', error);
      this.toast.error('No se pudo eliminar. Revisa la conexión.');
    }
  }

  trackById(_: number, c: Cotizacion): string {
    return c.id ?? c.folio;
  }
}
