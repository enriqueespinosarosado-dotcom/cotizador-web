import { bootstrapApplication } from '@angular/platform-browser';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { AppComponent } from './app/app'; // Verifica que la extensión sea correcta

const firebaseConfig = {
  apiKey: "AIzaSyAFO1ov0z2wnveLkL0Aw8VWRqOv4M0zDn4",
  authDomain: "escar-cotizaciones.firebaseapp.com",
  projectId: "escar-cotizaciones",
  storageBucket: "escar-cotizaciones.firebasestorage.app",
  messagingSenderId: "71384038653",
  appId: "1:71384038653:web:841922da378eb40a3e1294",
  measurementId: "G-VSKBVL6JGJ"
};

// Definimos la configuración fuera para que el compilador la lea estáticamente
const appConfig = {
  providers: [
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),
  ]
};

// Arrancamos con la configuración externa
bootstrapApplication(AppComponent, appConfig)
  .catch(err => console.error('Error en arranque:', err));