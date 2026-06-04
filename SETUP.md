# Polla Mundial 2026 - Guía de Instalación

## 1. Firebase (10 minutos)

1. Ve a https://console.firebase.google.com
2. Crea un nuevo proyecto (ej. `polla-mundial-2026`)
3. **Authentication**: Habilita "Email/Password"
4. **Firestore Database**: Crea base de datos (modo producción)
5. Ve a **Configuración del proyecto → SDK de configuración**
6. Copia las credenciales

## 2. Configurar el proyecto

```bash
# Instala dependencias
npm install

# Copia el archivo de entorno
copy .env.example .env
```

Edita `.env` con tus credenciales de Firebase y el email del admin:
```
VITE_FIREBASE_API_KEY=...
VITE_ADMIN_EMAIL=tu@correo.com
```

## 3. Reglas de Firestore

En Firebase Console → Firestore → Reglas, pega el contenido de `firestore.rules`

## 4. Ejecutar en local

```bash
npm run dev
```

## 5. Crear el admin

Registrate con el email que pusiste en `VITE_ADMIN_EMAIL`. 
Ese usuario auto-recibe rol admin y acceso inmediato.

## 6. Agregar partidos

Panel Admin → Partidos → Agregar partido

Los grupos del src/data/matches.js son de referencia.
Agrega los partidos manualmente desde el panel o 
ajusta los equipos según el sorteo oficial.

## 7. Configurar información de pago

Panel Admin → Configuración → rellena los datos bancarios.

## 8. Deploy en Vercel

```bash
npm install -g vercel
vercel
```

Agrega las variables de entorno en Vercel Dashboard → Settings → Environment Variables.

---

## Sistema de puntos

| Resultado | Puntos |
|-----------|--------|
| Marcador exacto (ej: 2-1 y era 2-1) | **4 pts** |
| Resultado correcto (1/X/2) | **1 pt** |
| Incorrecto | 0 pts |

## Flujo de usuarios

1. Usuario se registra → estado "Pendiente"
2. Ve pantalla de espera con datos de pago
3. Admin aprueba → usuario accede a la polla
4. Usuario pone sus marcadores hasta 5h antes de cada partido
5. Admin ingresa marcadores finales → puntos se calculan automático
