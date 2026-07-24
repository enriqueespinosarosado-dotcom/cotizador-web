import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Cotizacion } from '../models/cotizacion.model';

const ANCHO_A4_MM = 208;
const ANCHO_CAPTURA_PX = 800;
const VENTANA_PX = 1024;

@Injectable({ providedIn: 'root' })
export class PdfService {
  async generar(elementoOriginal: HTMLElement, cotizacion: Cotizacion): Promise<void> {
    const clon = this.clonarParaCaptura(elementoOriginal);
    document.body.appendChild(clon);
    try {
      await this.esperarImagenes(clon);

    // 2. Pequeña pausa opcional para asegurar que el DOM se haya repintado
    await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(clon, {
        scale: 3,
        useCORS: true,
        allowTaint: true,     // Permite imágenes locales en el canvas
  imageTimeout: 15000,
        logging: false,
        width: ANCHO_CAPTURA_PX,
        windowWidth: VENTANA_PX
      });
      const imgHeight = (canvas.height * ANCHO_A4_MM) / canvas.width;
      const dataUri = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(dataUri, 'PNG', 1, 1, ANCHO_A4_MM, imgHeight);
      pdf.save(this.nombreArchivo(cotizacion));
    } finally {
      document.body.removeChild(clon);
    }
  }
private async esperarImagenes(elemento: HTMLElement): Promise<void> {
  const imagenes = Array.from(elemento.querySelectorAll('img'));
  
  const promesas = imagenes.map(img => {
    // Si la imagen ya está completa, asegurar que se haya decodificado
    if (img.complete) {
      return img.decode().catch(() => {});
    }
    // Si aún se está cargando, esperar evento load/error
    return new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
  });

  await Promise.all(promesas);
}
  private clonarParaCaptura(elemento: HTMLElement): HTMLElement {
    const clon = elemento.cloneNode(true) as HTMLElement;
    Object.assign(clon.style, {
      position: 'absolute',
      left: '-9999px',
      top: '0',
      width: `${ANCHO_CAPTURA_PX}px`,
      display: 'block',
      background: 'white'
    });
    return clon;
  }

  private nombreArchivo(c: Cotizacion): string {
    const cliente = (c.cliente || 'S-N').replace(/[^a-z0-9_-]/gi, '_');
    return `Cotizacion_ES${c.folio}_${cliente}.pdf`;
  }
}
