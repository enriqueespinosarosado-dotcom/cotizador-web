import { Cotizacion, FormaPago, TipoImportacion } from '../models/cotizacion.model';

export const INCOTERMS: readonly string[] = ['EXW', 'CPT', 'CIP', 'DAP', 'DPU', 'FCA'];

export const FORMAS_PAGO: readonly FormaPago[] = ['Contado', 'Crédito'];

export const TIPOS_IMPORTACION: readonly TipoImportacion[] = ['Stock', 'Marítimo', 'Terrestre', 'Aéreo'];

export const MARCAS_LOGOS: readonly string[] = [
  'grove', 'national', 'liebherr', 'sany', 'xcmg',
  'linkbelt', 'manitex', 'tadano', 'terex', 'palfinger'
];

export const TERMINOS_FIJOS =
  '1.- Condiciones de pago: 50% Anticipo, 50% Antes de envío. En caso de mercancía de importación se requiere anticipo del 100% ' +
  '2.-Precios sujetos a cambios sin previo aviso. ' +
  '3.- Una vez confirmado su pedido y realizado el anticipo, No será cancelable, ni reembolsable. ' +
  '4.- Para pedidos que requieren anticipo, el tiempo de entrega inicia a partir de que se recibe en firme el pago del mismo. ' +
  '5.- Para embarcar su material el mismo día de su pago, éste debe estar en firme antes de la 1:00 PM. de lo contrario se programará para el siguiente día hábil. ' +
  '6.- Las entregas locales se programarán al siguiente día hábil de su pedido o pago en firme. ' +
  '7.- Favor de informarnos cuando realice algún depósito enviando su comprobante de pago junto con su orden de compra y datos fiscales completos para poder dar seguimiento a su pedido. ' +
  '8.- Favor de especificar en su pedido la forma de pago y uso del CFDI. ' +
  '9.- Factura elaborada que no sea pagada en el tiempo pactado podrá ser cancelada. ' +
  '10.- En caso de cancelación o devolución de mercancía se aplicará una penalización del 25% sobre el valor del producto. (cancelación o devolución sujetas a autorización de Gerencia General. El material debe enviarse a nuestras instalaciones con flete pagado. ' +
  '11.- Para equipos que se pidió anticipo el pedido es incancelable. ' +
  '12.- Esta cotizacion solo incluye los servicios detallados, cualquier trabajo adicional será cotizado por separado. ' +
  '13.- El plazo estimado de inicio de labores es de 3 dias habiles, contados desde la aprobacion y entrega de anticipo o totalidad.';

export const PORCENTAJE_IVA = 0.16;

export const EMPRESA = {
  nombre: 'ESCAR SOLUCIONES S.A. DE C.V.',
  rfc: 'ESO160224IVA',
  direccion: 'Nacajuca, Tabasco.',
  telefono: '999 184 5789',
  email: 'ventas.escarsoluciones@gmail.com',
  banco: 'SCOTIABANK',
  cuenta: '25601097766',
  clabe: '044 790 2560 1097 7667'
} as const;

export function crearCotizacionVacia(): Cotizacion {
  return {
    folio: '',
    cliente: '',
    atencionA: '',
    referencia: '',
    pago: 'Contado',
    importacion: 'Stock',
    incoterms: 'EXW',
    validez: '15 días',
    entrega: 'Inmediata',
    condicionesAdicionales: '',
    terminosFijos: TERMINOS_FIJOS,
    items: [],
    subtotal: 0,
    aplicarDescuento: false,
    porcentajeDescuento: 0,
    montoDescuento: 0,
    iva: 0,
    granTotal: 0
  };
}

export function generarFolio(): string {
  const folioCorto = Date.now().toString().slice(-4);
  const prefijoAnio = new Date().getFullYear().toString().slice(-2);
  return prefijoAnio + folioCorto;
}
