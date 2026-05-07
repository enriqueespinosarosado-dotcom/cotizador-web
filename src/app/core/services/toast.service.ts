import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  tipo: ToastTipo;
  mensaje: string;
}

const DURACION_MS = 3500;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(mensaje: string): void { this.mostrar('success', mensaje); }
  error(mensaje: string): void { this.mostrar('error', mensaje); }
  info(mensaje: string): void { this.mostrar('info', mensaje); }

  dismiss(id: number): void {
    this.toasts.update(lista => lista.filter(t => t.id !== id));
  }

  private mostrar(tipo: ToastTipo, mensaje: string): void {
    const id = ++this.nextId;
    this.toasts.update(lista => [...lista, { id, tipo, mensaje }]);
    setTimeout(() => this.dismiss(id), DURACION_MS);
  }
}
