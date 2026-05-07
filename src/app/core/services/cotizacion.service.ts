import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  doc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData
} from '@angular/fire/firestore';
import { BehaviorSubject, map } from 'rxjs';
import { Cotizacion } from '../models/cotizacion.model';
import { EMPRESA, PORCENTAJE_IVA } from '../constants/cotizacion.constants';

const COLECCION = 'cotizaciones';
const STORAGE_KEY = 'escarsoluciones_data';

@Injectable({ providedIn: 'root' })
export class CotizacionService {
  private firestore = inject(Firestore);

  private cotizacionesSubject = new BehaviorSubject<Cotizacion[]>([]);
  readonly cotizaciones$ = this.cotizacionesSubject.asObservable();
  readonly clientes$ = this.cotizaciones$.pipe(
    map(lista => Array.from(new Set(lista.map(c => c.cliente).filter(Boolean))))
  );

  constructor() {
    this.cargarDesdeLocalStorage();
    this.escucharCambios();
  }

  private get coleccion(): CollectionReference<DocumentData> {
    return collection(this.firestore, COLECCION);
  }

  private escucharCambios(): void {
    const q = query(this.coleccion, orderBy('fechaCreacion', 'desc'));
    onSnapshot(q, snapshot => {
      const lista = snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as Cotizacion);
      this.cotizacionesSubject.next(lista);
      this.persistirEnLocalStorage(lista);
    }, error => {
      console.error('Error en listener de Firestore:', error);
    });
  }

  private persistirEnLocalStorage(lista: Cotizacion[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
    } catch {
      // ignorar fallos de cuota o navegación privada
    }
  }

  private cargarDesdeLocalStorage(): void {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return;
    try {
      this.cotizacionesSubject.next(JSON.parse(data));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  obtenerPorId(id: string): Cotizacion | undefined {
    return this.cotizacionesSubject.value.find(c => c.id === id);
  }

  async guardar(cotizacion: Cotizacion): Promise<Cotizacion> {
    if (cotizacion.id) {
      const { id, ...datos } = cotizacion;
      const docRef = doc(this.firestore, `${COLECCION}/${id}`);
      await updateDoc(docRef, { ...datos, ultimaEdicion: new Date() });
      return cotizacion;
    }
    const docCreado = await addDoc(this.coleccion, {
      ...cotizacion,
      fechaCreacion: new Date(),
      empresa: 'ESCAR'
    });
    return { ...cotizacion, id: docCreado.id };
  }

  async eliminar(id: string): Promise<void> {
    const docRef = doc(this.firestore, COLECCION, id);
    await deleteDoc(docRef);
  }

  recalcularTotales(cotizacion: Cotizacion): void {
    cotizacion.subtotal = cotizacion.items.reduce(
      (acc, item) => acc + (item.total || 0),
      0
    );
    cotizacion.montoDescuento = cotizacion.aplicarDescuento
      ? cotizacion.subtotal * (cotizacion.porcentajeDescuento / 100)
      : 0;
    const subtotalConDescuento = cotizacion.subtotal - cotizacion.montoDescuento;
    cotizacion.iva = subtotalConDescuento * PORCENTAJE_IVA;
    cotizacion.granTotal = subtotalConDescuento + cotizacion.iva;
  }

  readonly empresa = EMPRESA;
}
