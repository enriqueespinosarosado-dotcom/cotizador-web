export interface ItemCotizacion {
  producto: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
}

export type FormaPago = 'Contado' | 'Crédito';
export type TipoImportacion = 'Stock' | 'Marítimo' | 'Terrestre' | 'Aéreo';

export interface Cotizacion {
  id?: string;
  folio: string;
  cliente: string;
  atencionA: string;
  referencia: string;
  pago: FormaPago;
  importacion: TipoImportacion;
  incoterms: string;
  validez: string;
  entrega: string;
  condicionesAdicionales: string;
  terminosFijos: string;
  items: ItemCotizacion[];
  subtotal: number;
  aplicarDescuento: boolean;
  porcentajeDescuento: number;
  montoDescuento: number;
  iva: number;
  granTotal: number;
  fechaCreacion?: Date;
  ultimaEdicion?: Date;
  empresa?: string;
}
