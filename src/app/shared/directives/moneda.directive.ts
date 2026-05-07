import { Directive, ElementRef, HostListener, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const FORMATO_MONEDA = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

@Directive({
  selector: 'input[appMoneda]',
  standalone: true,
  host: {
    inputmode: 'decimal',
    autocomplete: 'off',
    type: 'text'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MonedaDirective),
      multi: true
    }
  ]
})
export class MonedaDirective implements ControlValueAccessor {
  private onChange: (valor: number) => void = () => {};
  private onTouched: () => void = () => {};
  private valor = 0;
  private enfocado = false;

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const limpio = this.sanitizar(input.value);
    if (limpio !== input.value) {
      input.value = limpio;
    }
    const num = limpio === '' || limpio === '.' ? 0 : parseFloat(limpio);
    this.valor = isNaN(num) ? 0 : num;
    this.onChange(this.valor);
  }

  @HostListener('focus')
  onFocus(): void {
    this.enfocado = true;
    this.el.nativeElement.value = this.valor === 0 ? '' : String(this.valor);
  }

  @HostListener('blur')
  onBlur(): void {
    this.enfocado = false;
    this.formatearVista();
    this.onTouched();
  }

  writeValue(valor: number | null | undefined): void {
    this.valor = valor ?? 0;
    if (!this.enfocado) {
      this.formatearVista();
    }
  }

  registerOnChange(fn: (valor: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.el.nativeElement.disabled = disabled;
  }

  private sanitizar(raw: string): string {
    let limpio = raw.replace(/[^\d.]/g, '');
    const partes = limpio.split('.');
    if (partes.length > 1) {
      limpio = partes[0] + '.' + partes.slice(1).join('').slice(0, 2);
    }
    return limpio;
  }

  private formatearVista(): void {
    this.el.nativeElement.value = this.valor ? FORMATO_MONEDA.format(this.valor) : '';
  }
}
