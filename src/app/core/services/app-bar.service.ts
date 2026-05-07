import { Injectable, signal } from '@angular/core';
import { IconName } from '../../shared/icon/icon.component';

export type AppBarVariant = 'primario' | 'exito' | 'info' | 'ghost' | 'peligro';

export interface AppBarAction {
  label: string;
  icon?: IconName;
  variant?: AppBarVariant;
  handler: () => void;
  disabled?: boolean;
}

export interface AppBarConfig {
  titulo: string;
  back?: string | null;
  acciones?: AppBarAction[];
}

const VACIO: AppBarConfig = { titulo: '', back: null, acciones: [] };

@Injectable({ providedIn: 'root' })
export class AppBarService {
  readonly config = signal<AppBarConfig>(VACIO);

  configurar(config: AppBarConfig): void {
    this.config.set({ acciones: [], back: null, ...config });
  }

  reset(): void {
    this.config.set(VACIO);
  }
}
