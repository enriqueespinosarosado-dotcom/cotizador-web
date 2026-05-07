import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';

import { routes } from './app.routes';

const firebaseConfig = {
  apiKey: 'AIzaSyAFO1ov0z2wnveLkL0Aw8VWRqOv4M0zDn4',
  authDomain: 'escar-cotizaciones.firebaseapp.com',
  projectId: 'escar-cotizaciones',
  storageBucket: 'escar-cotizaciones.firebasestorage.app',
  messagingSenderId: '71384038653',
  appId: '1:71384038653:web:841922da378eb40a3e1294',
  measurementId: 'G-VSKBVL6JGJ'
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore())
  ]
};
