import { Injectable } from '@angular/core';

const UNIDADES = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
const DECENAS = ['DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const ESPECIALES = ['ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
const CIENTOS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

@Injectable({ providedIn: 'root' })
export class NumeroLetrasService {
  convertir(monto: number): string {
    if (!monto || monto === 0) return 'CERO PESOS 00/100 M.N.';
    const entero = Math.floor(monto);
    const centavos = Math.round((monto - entero) * 100).toString().padStart(2, '0');
    return `${this.numeroALetras(entero)} PESOS ${centavos}/100 M.N.`.toUpperCase();
  }

  private numeroALetras(n: number): string {
    if (n === 100) return 'CIEN';
    if (n < 10) return UNIDADES[n];
    if (n < 20) return n >= 11 && n <= 19 ? ESPECIALES[n - 11] : DECENAS[0];
    if (n < 100) {
      const d = Math.floor(n / 10);
      const u = n % 10;
      return u > 0 ? `${DECENAS[d - 1]} Y ${UNIDADES[u]}` : DECENAS[d - 1];
    }
    if (n < 1000) {
      const c = Math.floor(n / 100);
      const resto = n % 100;
      return resto > 0 ? `${CIENTOS[c]} ${this.numeroALetras(resto)}` : CIENTOS[c];
    }
    if (n < 1000000) {
      const mil = Math.floor(n / 1000);
      const resto = n % 1000;
      const mstr = mil === 1 ? 'MIL' : `${this.numeroALetras(mil)} MIL`;
      return resto > 0 ? `${mstr} ${this.numeroALetras(resto)}` : mstr;
    }
    return 'CANTIDAD MUY ALTA';
  }
}
