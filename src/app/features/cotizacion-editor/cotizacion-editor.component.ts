import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Cotizacion } from '../../core/models/cotizacion.model';
import {
  crearCotizacionVacia,
  generarFolio
} from '../../core/constants/cotizacion.constants';
import { CotizacionService } from '../../core/services/cotizacion.service';
import { PdfService } from '../../core/services/pdf.service';
import { AppBarService } from '../../core/services/app-bar.service';
import { ToastService } from '../../core/services/toast.service';
import { PanelControlComponent } from './panel-control/panel-control.component';
import { FormatoPdfComponent } from './formato-pdf/formato-pdf.component';
import { ModalComponent } from '../../shared/modal/modal.component';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-cotizacion-editor',
  standalone: true,
  imports: [
    CommonModule,
    PanelControlComponent,
    FormatoPdfComponent,
    ModalComponent,
    IconComponent
  ],
  templateUrl: './cotizacion-editor.component.html',
  styleUrls: ['./cotizacion-editor.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CotizacionEditorComponent implements OnInit, OnDestroy {
  private cotizacionService = inject(CotizacionService);
  private pdfService = inject(PdfService);
  private router = inject(Router);
  private appBar = inject(AppBarService);
  private toast = inject(ToastService);

  @ViewChild('formatoPagina') formatoComp!: FormatoPdfComponent;

  readonly cotizacion = signal<Cotizacion>(this.iniciar());
  readonly mostrarPreview = signal(false);


  
  @Input() set id(valor: string | undefined) {
    if (valor) {
      const existente = this.cotizacionService.obtenerPorId(valor);
      if (existente) {
        this.cotizacion.set(structuredClone(existente));
      }
    } else {
      this.cotizacion.set(this.iniciar());
    }
    this.refrescarBarra();
  }

  ngOnInit(): void {
    this.refrescarBarra();
  }

  ngOnDestroy(): void {
    this.appBar.reset();
  }

  private refrescarBarra(): void {
    const c = this.cotizacion();
    const tituloBase = c.id ? `Editar ES${c.folio}` : 'Nueva cotización';
    this.appBar.configurar({
      titulo: tituloBase,
      back: '/',
      acciones: [
        { label: 'Nueva',        icon: 'plus',      variant: 'ghost', handler: () => this.nuevaCotizacion() },
        { label: 'Vista previa', icon: 'file-text', variant: 'info', handler: () => this.abrirPreview() },
        { label: 'Guardar',      icon: 'save',      variant: 'primario', handler: () => this.guardar() }
      ]
    });
  }

  private iniciar(): Cotizacion {
    const c = crearCotizacionVacia();
    c.folio = generarFolio();
    return c;
  }

  recalcular(): void {
    const c = this.cotizacion();
    this.cotizacionService.recalcularTotales(c);
    this.cotizacion.set({ ...c });
  }

  abrirPreview(): void {
    // Refresca la referencia para garantizar que la vista previa
    // tome el último valor de cualquier campo (especialmente notas).
    this.cotizacion.update(c => ({ ...c }));
    this.mostrarPreview.set(true);
  }

  cerrarPreview(): void {
    this.mostrarPreview.set(false);
  }

  async guardar(): Promise<void> {
    const c = this.cotizacion();
    if (!c.cliente?.trim()) {
      this.toast.error('Escribe el nombre del cliente antes de guardar.');
      return;
    }
    try {
      const eraNueva = !c.id;
      const guardada = await this.cotizacionService.guardar(c);
      this.cotizacion.set(guardada);
      this.refrescarBarra();
      this.toast.success(eraNueva ? '🚀 Cotización guardada' : '✅ Cotización actualizada');
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Error al guardar:', error);
      this.toast.error('No se pudo sincronizar. Revisa tu internet.');
    }
  }

  async generarPdf(): Promise<void> {
  const elemento = this.formatoComp?.obtenerElementoFormato();
  if (!elemento) return;
  if (!this.cotizacion().items.length) {
    this.toast.error('Agrega al menos un producto antes de descargar.');
    return;
  }

  this.toast.info('Generando PDF...');

  try {
    // 1. Activar clase para sustituir el textarea por el div formateado
    elemento.classList.add('generando-pdf');

    // 2. Generar el PDF
    await this.pdfService.generar(elemento, this.cotizacion());
    this.toast.success('📄 PDF descargado');
  } catch (error) {
    console.error('Error al generar PDF:', error);
    this.toast.error('No se pudo generar el PDF.');
  } finally {
    // 3. Restaurar la vista editable (se ejecuta siempre)
    elemento.classList.remove('generando-pdf');
  }
}

  nuevaCotizacion(): void {
    this.cotizacion.set(this.iniciar());
    this.refrescarBarra();
    this.router.navigate(['/cotizacion/nueva']);
    this.toast.info('Nueva cotización lista');
  }
}
