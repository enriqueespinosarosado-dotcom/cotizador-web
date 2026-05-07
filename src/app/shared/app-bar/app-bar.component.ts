import { ChangeDetectionStrategy, Component, HostListener, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AppBarAction, AppBarService } from '../../core/services/app-bar.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-app-bar',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './app-bar.component.html',
  styleUrls: ['./app-bar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppBarComponent {
  private appBar = inject(AppBarService);
  private router = inject(Router);

  readonly config = this.appBar.config;
  readonly menuAbierto = signal(false);

  readonly tieneAcciones = computed(() => (this.config().acciones?.length ?? 0) > 0);

  toggleMenu(): void {
    this.menuAbierto.update(v => !v);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  ejecutar(accion: AppBarAction): void {
    if (accion.disabled) return;
    accion.handler();
    this.cerrarMenu();
  }

  irAtras(): void {
    const back = this.config().back;
    if (back) {
      this.router.navigateByUrl(back);
      this.cerrarMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuAbierto()) this.cerrarMenu();
  }

  trackByLabel(_: number, a: AppBarAction): string {
    return a.label;
  }
}
