# SnapPDF mobile starter

Base inicial para convertir tu herramienta de unir imágenes a PDF en una app web-first lista para empaquetar con Capacitor para Android e iOS.

## Stack
- Vite
- JavaScript
- jsPDF
- Capacitor

## Requisitos previos
- Node.js instalado
- Para Android: Android Studio
- Para iOS: macOS + Xcode

## Instalar dependencias
```bash
npm install
```

## Levantar en navegador
```bash
npm run dev
```

## Generar build web
```bash
npm run build
```

## Crear proyectos nativos
```bash
npx cap add android
npx cap add ios
```

## Sincronizar el build web dentro de Android/iOS
```bash
npm run build
npx cap sync
```

## Abrir proyectos nativos
```bash
npm run cap:android
npm run cap:ios
```

## Próximos pasos recomendados
1. Cambiar reordenamiento por drag & drop
2. Agregar rotación de imágenes
3. Agregar compresión
4. Preparar pantalla de onboarding corta
5. Definir plan Free vs Pro
