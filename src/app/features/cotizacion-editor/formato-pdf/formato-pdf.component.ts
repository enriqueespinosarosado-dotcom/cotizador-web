import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Cotizacion } from '../../../core/models/cotizacion.model';
import { NumeroLetrasService } from '../../../core/services/numero-letras.service';
import { EMPRESA, MARCAS_LOGOS } from '../../../core/constants/cotizacion.constants';
import { SoloEnterosDirective } from '../../../shared/directives/solo-enteros.directive';
import { MonedaDirective } from '../../../shared/directives/moneda.directive';

@Component({
  selector: 'app-formato-pdf',
  standalone: true,
  imports: [CommonModule, FormsModule, SoloEnterosDirective, MonedaDirective],
  templateUrl: './formato-pdf.component.html',
  styleUrls: ['./formato-pdf.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormatoPdfComponent {
  private numeroLetras = inject(NumeroLetrasService);

  @Input({ required: true }) cotizacion!: Cotizacion;
  @Output() cotizacionChange = new EventEmitter<void>();

  @ViewChild('formato', { static: true }) formato!: ElementRef<HTMLElement>;

  readonly fechaActual = new Date();
  readonly empresa = EMPRESA;
  readonly marcas = MARCAS_LOGOS;

  totalEnLetra(): string {
    return this.numeroLetras.convertir(this.cotizacion.granTotal);
  }

  recalcularItem(index: number): void {
    const item = this.cotizacion.items[index];
    item.total = (item.cantidad || 0) * (item.precioUnitario || 0);
    this.cotizacionChange.emit();
  }

  eliminarItem(index: number): void {
    this.cotizacion.items.splice(index, 1);
    this.cotizacionChange.emit();
  }

  obtenerElementoFormato(): HTMLElement {
    return this.formato.nativeElement;

    
  }

autoAjustarAltitud(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    if (textarea) {
      // Resetea la altura para calcular elscrollHeight correcto al borrar texto
      textarea.style.height = 'auto';
      // Ajusta la altura al contenido real
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }

}
