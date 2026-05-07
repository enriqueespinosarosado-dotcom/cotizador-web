import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast-container.component.html',
  styleUrls: ['./toast-container.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToastContainerComponent {
  private toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;

  cerrar(t: Toast): void {
    this.toastService.dismiss(t.id);
  }

  trackById(_: number, t: Toast): number {
    return t.id;
  }

  icono(t: Toast): string {
    switch (t.tipo) {
      case 'success': return '✅';
      case 'error': return '⚠️';
      case 'info': return 'ℹ️';
    }
  }
}
