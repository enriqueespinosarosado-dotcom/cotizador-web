import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Cotizacion, ItemCotizacion } from '../../../core/models/cotizacion.model';
import {
  INCOTERMS,
  FORMAS_PAGO,
  TIPOS_IMPORTACION
} from '../../../core/constants/cotizacion.constants';
import { SoloEnterosDirective } from '../../../shared/directives/solo-enteros.directive';
import { MonedaDirective } from '../../../shared/directives/moneda.directive';
import { IconComponent } from '../../../shared/icon/icon.component';

interface BorradorItem {
  producto: string;
  cantidad: number;
  precioUnitario: number;
}

const BORRADOR_INICIAL: BorradorItem = { producto: '', cantidad: 1, precioUnitario: 0 };

@Component({
  selector: 'app-panel-control',
  standalone: true,
  imports: [CommonModule, FormsModule, SoloEnterosDirective, MonedaDirective, IconComponent],
  templateUrl: './panel-control.component.html',
  styleUrls: ['./panel-control.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PanelControlComponent {
  @Input({ required: true }) cotizacion!: Cotizacion;
  @Output() cotizacionChange = new EventEmitter<void>();

  readonly incoterms = INCOTERMS;
  readonly formasPago = FORMAS_PAGO;
  readonly tiposImportacion = TIPOS_IMPORTACION;

  borrador: BorradorItem = { ...BORRADOR_INICIAL };

  agregarProducto(): void {
    if (!this.borrador.producto.trim()) return;
    const item: ItemCotizacion = {
      producto: this.borrador.producto,
      cantidad: this.borrador.cantidad,
      precioUnitario: this.borrador.precioUnitario,
      total: this.borrador.cantidad * this.borrador.precioUnitario
    };
    this.cotizacion.items.push(item);
    this.borrador = { ...BORRADOR_INICIAL };
    this.cotizacionChange.emit();
  }

  eliminarItem(index: number): void {
    this.cotizacion.items.splice(index, 1);
    this.cotizacionChange.emit();
  }

  notificarCambio(): void {
    this.cotizacionChange.emit();
  }

  trackByIndex(index: number): number {
    return index;
  }
}
