import { Component, OnInit, EnvironmentInjector } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { inject } from '@angular/core';
import { Firestore, collection, addDoc, doc, deleteDoc, updateDoc, collectionData, query, orderBy, onSnapshot } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Optional } from '@angular/core';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit{
  private firestore = inject(Firestore);
  constructor() {
    this.firestore = inject(Firestore);
  } // Inyectamos la base de datos

  // Esta función enviará tu cotización actual a Firebase
  async guardarCotizacion() {
    if (!this.cotizacion.cliente) {
    alert("Por favor, escribe el nombre del cliente.");
    return;
  }

  try {
    const col = collection(this.firestore!, 'cotizaciones');

    // Si la cotización ya tiene un ID de Firebase, la actualizamos
    if (this.cotizacion['id']) {
      const docRef = doc(this.firestore, `cotizaciones/${this.cotizacion['id']}`);
      const { id, ...datosAEnviar } = this.cotizacion;
      await updateDoc(docRef, { ...datosAEnviar, ultimaEdicion: new Date() });
      alert("✅ Cotización actualizada en la nube");
    } else {
      // Si es nueva, la creamos
      const docCreado = await addDoc(col, {
        ...this.cotizacion,
        fechaCreacion: new Date(),
        empresa: 'ESCAR'
      });
      // Guardamos el ID que nos dio Firebase por si seguimos editando
      this.cotizacion.id = docCreado.id;
      alert("🚀 ¡Cotización guardada exitosamente!");
    }

    this.vistaActual = 'inicio'; // Regresamos al menú
  } catch (error) {
    console.error("Error al guardar:", error);
    alert("No se pudo sincronizar. Revisa tu internet.");
  }
}
  vistaActual: string = 'inicio';
historialCotizaciones: any[] = [];
listaClientes: string[] = [];

  cotizacion: any = {
    id:'',
   folio: '',
  cliente: '',
  atencionA: '',
  referencia: '',
  pago: 'Contado',
  importacion: 'Stock',
  incoterms: 'EXW',
  validez: '15 días', // Ahora editable en el formulario
  entrega: 'Inmediata', // Ahora editable en el formulario
  condicionesAdicionales: '',
  // Términos fijos que no cambian
  terminosFijos: '1.- Condiciones de pago: 50% Anticipo, 50% Antes de envío. En caso de mercancía de importación se requiere anticipo del 100% 2.-Precios sujetos a cambios sin previo aviso. 3.- Una vez confirmado su pedido y realizado el anticipo, No será cancelable, ni reembolsable. 4.- Para pedidos que requieren anticipo, el tiempo de entrega inicia a partir de que se recibe en firme el pago del mismo. 5.- Para embarcar su material el mismo día de su pago, éste debe estar en firme antes de la 1:00 PM. de lo contrario se programará para el siguiente día hábil. 6.- Las entregas locales se programarán al siguiente día hábil de su pedido o pago en firme. 7.- Favor de informarnos cuando realice algún depósito enviando su comprobante de pago junto con  su orden de compra y datos fiscales completos para poder dar seguimiento a su pedido. 8.- Favor de especificar en  su pedido la forma de pago y uso del CFDI. 9.- Factura elaborada que no sea pagada en el tiempo pactado podrá ser cancelada. 10.- En caso de cancelación o devolución de mercancía se aplicará una penalización del 25% sobre el valor del producto. (cancelación o devolución sujetas a autorización de Gerencia General. El material debe enviarse a nuestras instalaciones con flete pagado. 11.- Para equipos que se pidió anticipo el pedido es incancelable. 12.- Esta cotizacion solo incluye los servicios detallados, cualquier trabajo adicional será cotizado por separado. 13.- El plazo estimado de inicio de labores es de 3 dias habiles, contados desde la aprobacion y entrega de anticipo o totalidad.',
  items: [] as any[],
  subtotal: 0,
  aplicarDescuento: false,
  porcentajeDescuento: 0,
  montoDescuento: 0,
  iva: 0,
  granTotal: 0
  };
  listaIncoterms = ['EXW', 'CPT', 'CIP', 'DAP', 'DPU', 'FCA'];
  ngOnInit(){
    if (this.firestore) {
    this.generarNuevoFolio();
    this.cargarDesdeLocalStorage();
    this.escucharCotizaciones();
  }}
  escucharCotizaciones() {
  const col = collection(this.firestore!, 'cotizaciones');
  const q = query(col, orderBy('fechaCreacion', 'desc'));

  // Esto actualiza tu lista automáticamente cada vez que algo cambie en la nube
  onSnapshot(q, (snapshot) => {
    this.historialCotizaciones = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    // Opcional: Crear lista de clientes única para el autocompletado
    this.listaClientes = [...new Set(this.historialCotizaciones.map(c => c.cliente))];
  });
}
  generarNuevoFolio() {
    const fullTimestamp = Date.now().toString();
    const folioCorto = fullTimestamp.slice(-4);
    const prefijoAnio = new Date().getFullYear().toString().slice(-2);
    this.cotizacion.folio = prefijoAnio + folioCorto;
  }
  // Función para convertir número a letras
get totalEnLetra() {
  const total = this.cotizacion.granTotal;
  if (!total || total === 0) return "CERO PESOS 00/100 M.N.";

  const numALetras = (n: number): string => {
    const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const decenas = ['DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const especiales = ['ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
    const cientos = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

    if (n === 100) return 'CIEN';
    if (n < 10) return unidades[n];
    if (n < 20) return n >= 11 && n <= 19 ? especiales[n - 11] : decenas[0];
    if (n < 100) {
      const d = Math.floor(n / 10);
      const u = n % 10;
      return u > 0 ? `${decenas[d - 1]} Y ${unidades[u]}` : decenas[d - 1];
    }
    if (n < 1000) {
      const c = Math.floor(n / 100);
      const resto = n % 100;
      return resto > 0 ? `${cientos[c]} ${numALetras(resto)}` : cientos[c];
    }
    if (n < 1000000) {
      const mil = Math.floor(n / 1000);
      const resto = n % 1000;
      let mstr = mil === 1 ? 'MIL' : `${numALetras(mil)} MIL`;
      return resto > 0 ? `${mstr} ${numALetras(resto)}` : mstr;
    }
    return "CANTIDAD MUY ALTA";
  };

  const entero = Math.floor(total);
  const centavos = Math.round((total - entero) * 100).toString().padStart(2, '0');
  
  return `${numALetras(entero)} PESOS ${centavos}/100 M.N.`.toUpperCase();
}

  nuevoItem = {
    producto: '',
    cantidad: 1,
    precioUnitario: 0
  };

  nuevaCotizacion() {
  this.cotizacion = {
   folio: '',
  cliente: '',
  atencionA: '',
  referencia: '',
  pago: 'Contado',
  importacion: 'Stock',
  incoterms: 'EXW',
  validez: '15 días', // Ahora editable en el formulario
  entrega: 'Inmediata', // Ahora editable en el formulario
  condicionesAdicionales: '',
  // Términos fijos que no cambian
  terminosFijos: '1.- Condiciones de pago: 50% Anticipo, 50% Antes de envío. En caso de mercancía de importación se requiere anticipo del 100% 2.-Precios sujetos a cambios sin previo aviso. 3.- Una vez confirmado su pedido y realizado el anticipo, No será cancelable, ni reembolsable. 4.- Para pedidos que requieren anticipo, el tiempo de entrega inicia a partir de que se recibe en firme el pago del mismo. 5.- Para embarcar su material el mismo día de su pago, éste debe estar en firme antes de la 1:00 PM. de lo contrario se programará para el siguiente día hábil. 6.- Las entregas locales se programarán al siguiente día hábil de su pedido o pago en firme. 7.- Favor de informarnos cuando realice algún depósito enviando su comprobante de pago junto con  su orden de compra y datos fiscales completos para poder dar seguimiento a su pedido. 8.- Favor de especificar en  su pedido la forma de pago y uso del CFDI. 9.- Factura elaborada que no sea pagada en el tiempo pactado podrá ser cancelada. 10.- En caso de cancelación o devolución de mercancía se aplicará una penalización del 25% sobre el valor del producto. (cancelación o devolución sujetas a autorización de Gerencia General. El material debe enviarse a nuestras instalaciones con flete pagado. 11.- Para equipos que se pidió anticipo el pedido es incancelable. 12.- Esta cotizacion solo incluye los servicios detallados, cualquier trabajo adicional será cotizado por separado. 13.- El plazo estimado de inicio de labores es de 3 dias habiles, contados desde la aprobacion y entrega de anticipo o totalidad.',
  items: [] as any[],
  subtotal: 0,
  aplicarDescuento: false,
  porcentajeDescuento: 0,
  montoDescuento: 0,
  iva: 0,
  granTotal: 0
  };
  this.nuevoItem = { producto: '', cantidad: 1, precioUnitario: 0 };
  this.generarNuevoFolio(); // Crea un folio nuevo para la siguiente
}

  agregarProducto() {
    const totalItem = this.nuevoItem.cantidad * this.nuevoItem.precioUnitario;
    
    // Agregamos el producto a la lista
    this.cotizacion.items.push({
      ...this.nuevoItem,
      total: totalItem
    });

    // Recalculamos totales
    this.actualizarTotales();

    // Limpiamos el formulario para el siguiente producto
    this.nuevoItem = { producto: '', cantidad: 1, precioUnitario: 0 };
  }

  actualizarTotales() {
  // Le indicamos a TypeScript que 'acc' es un número e 'item' es un objeto con la propiedad 'total'
  this.cotizacion.subtotal = this.cotizacion.items.reduce((acc: number, item: any) => {
    return acc + (item.total || 0);
  }, 0);

  if (this.cotizacion.aplicarDescuento) {
    this.cotizacion.montoDescuento = this.cotizacion.subtotal * (this.cotizacion.porcentajeDescuento / 100);
  } else {
    this.cotizacion.montoDescuento = 0;
  }

  const subtotalConDescuento = this.cotizacion.subtotal - this.cotizacion.montoDescuento;
  this.cotizacion.iva = subtotalConDescuento * 0.16;
  this.cotizacion.granTotal = subtotalConDescuento + this.cotizacion.iva;
}

  fechaActual = new Date();

generarPDF() {
  const original = document.getElementById('cotizacion-formato');
  if (!original) return;

  // 1. Clonamos para no afectar lo que el usuario ve
  const clon = original.cloneNode(true) as HTMLElement;
  
  // 2. Estilo del clon: Forzamos el aspecto de "Hoja A4"
  Object.assign(clon.style, {
    position: 'absolute',
    left: '-9999px',
    top: '0',
    width: '800px',
    display: 'block',
    background: 'white'
  });

  document.body.appendChild(clon);

  html2canvas(clon, { 
    scale: 3, // Máxima nitidez para logos de maquinaria
    useCORS: true,
    logging: false,
    width: 800,
    windowWidth: 1024 // Forzamos vista de escritorio
  }).then((canvas) => {
    const imgWidth = 208; // Ancho A4
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const FILEURI = canvas.toDataURL('image/png');
    const PDF = new jsPDF('p', 'mm', 'a4');
    
    const nombreArchivo = `Cotizacion_ES${this.cotizacion.folio}_${this.cotizacion.cliente || 'S-N'}.pdf`;
    
    // Dejamos un pequeño margen de 1mm arriba y a los lados
    PDF.addImage(FILEURI, 'PNG', 1, 1, imgWidth, imgHeight);
    PDF.save(nombreArchivo);

    document.body.removeChild(clon);
  });
}

async eliminarCotizacionDeHistorial(cotizacion: any) {
  if (confirm(`¿Estás seguro de eliminar la cotización ES${cotizacion.folio} de ${cotizacion.cliente}?`)) {
    try {
      // 1. La borramos de Firebase (ajusta 'cotizaciones' al nombre de tu colección)
      const docRef = doc(this.firestore, 'cotizaciones', cotizacion.id);
      await deleteDoc(docRef);

      // 2. La borramos de la lista que se está mostrando en pantalla
      this.historialCotizaciones = this.historialCotizaciones.filter(c => c.id !== cotizacion.id);
      
      alert('Cotización eliminada con éxito.');
    } catch (error) {
      console.error("Error al eliminar:", error);
      alert('No se pudo eliminar la cotización. Revisa la conexión.');
    }
  }
}


// Eliminar un producto de la tabla actual
eliminarProducto(index: number) {
  this.cotizacion.items.splice(index, 1);
  this.actualizarTotales();
}

// Cargar una cotización para editar
editarCotizacion(c: any) {
  this.cotizacion = JSON.parse(JSON.stringify(c));
  this.vistaActual = 'formulario';
}

// Guardar todo en la memoria del dispositivo
persistirDatos() {
  localStorage.setItem('escarsoluciones_data', JSON.stringify(this.historialCotizaciones));
  // Extraer clientes únicos para el futuro
  this.listaClientes = [...new Set(this.historialCotizaciones.map(c => c.cliente))];
}

cargarDesdeLocalStorage() {
  const data = localStorage.getItem('escarsoluciones_data');
  if (data) {
    this.historialCotizaciones = JSON.parse(data);
    this.listaClientes = [...new Set(this.historialCotizaciones.map(c => c.cliente))];
  }
}
}