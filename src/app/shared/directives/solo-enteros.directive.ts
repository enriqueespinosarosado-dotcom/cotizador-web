import { Directive, ElementRef, HostListener, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: 'input[appSoloEnteros]',
  standalone: true,
  host: {
    inputmode: 'numeric',
    autocomplete: 'off',
    type: 'text'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SoloEnterosDirective),
      multi: true
    }
  ]
})
export class SoloEnterosDirective implements ControlValueAccessor {
  private onChange: (valor: number) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.replace(/\D/g, '');
    if (limpio !== input.value) {
      input.value = limpio;
    }
    this.onChange(limpio === '' ? 0 : parseInt(limpio, 10));
  }

  @HostListener('blur')
  onBlur(): void {
    this.onTouched();
  }

  writeValue(valor: number | null | undefined): void {
    this.el.nativeElement.value = valor == null || isNaN(valor) ? '' : String(valor);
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
}
