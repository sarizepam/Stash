# Instalación, ejecución y compilación

## Requisitos
Equipo Windows, Linux o macOS para desarrollo Android; macOS con Xcode para simulación iOS. Git, Node.js y npm compatibles con el SDK declarado en `package.json`, conexión a Internet para instalar dependencias, y un dispositivo con Expo Go compatible o un emulador. Android Studio es necesario para el emulador Android. Verificar las versiones locales:

```bash
node -v
npm -v
git --version
```

## Descargar el proyecto

```bash
git clone https://github.com/sarizepam/Stash.git
cd Stash
npm ci
npx expo-doctor
npx tsc --noEmit
```

Si el repositorio es privado, se necesita autorización de acceso. No se necesita configurar un servidor SQL: la base local se crea al arrancar.

## Ejecutar

```bash
npx expo start --clear
```

Presionar `a` para Android o `i` para iOS en macOS. Para dispositivo físico, escanear el QR con Expo Go o la cámara según la plataforma. Si la red local impide conectar:

```bash
npx expo start --tunnel --clear
```

Expo Go permite probar el funcionamiento básico; los iconos nativos y la identidad de las notificaciones corresponden a Expo Go hasta generar una compilación independiente.

## Generar APK Android
Con una cuenta Expo autorizada para el proyecto EAS y el perfil `preview` existente en `eas.json`:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

Descargar el APK desde el enlace que devuelve EAS e instalarlo en Android autorizando la instalación desde la fuente correspondiente. No compartir credenciales ni claves de firma. La distribución independiente de iOS requiere un proceso distinto de firma y distribución de Apple; no se ha validado una compilación independiente en este MVP.

## Consultar SQLite durante desarrollo
Con la app abierta, usar `Shift + M` en la terminal de Expo y seleccionar el inspector SQLite cuando esté disponible. Si no conecta, en macOS se puede localizar la base del simulador:

```bash
find ~/Library/Developer/CoreSimulator/Devices -name 'stash.db' 2>/dev/null
```

Identificar la ruta del simulador correcto y sustituir `RUTA_REAL` en:

```bash
sqlite3 'RUTA_REAL' ".backup '$HOME/Desktop/stash-copia.db'"
```

Abrir la copia con DB Browser for SQLite. No publicar la base ni sus contraseñas. Para capturas utilizar datos ficticios.
