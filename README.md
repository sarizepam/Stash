# STASH: Aplicación móvil multiplataforma para la administración de finanzas personales

## Integrantes del equipo

El proyecto STASH fue desarrollado como parte de la
experiencia educativa Proyecto Integrador de
Tecnologías Computacionales de la Universidad Veracruzana.

| Integrante | Responsabilidades |
|---|---|
| Sarah Gabriela Hernández Castillo | Programación, implementación de funcionalidades e integración de la aplicación. |
| Annie Lucía Carruyo Fernández | Coordinación del proyecto, diseño UI/UX y documentación. |
| Ximena Ramírez Salinas | Elaboración y revisión de la documentación del proyecto. |
| Angel Gabriel Flores González | Apoyo en el desarrollo y pruebas funcionales de la aplicación. |


## Descripción del proyecto

STASH es una aplicación móvil multiplataforma orientada a la administración de finanzas personales. Fue desarrollada mediante **React Native y Expo**, permitiendo utilizar una misma base de código para dispositivos **Android e iOS**.

La aplicación permite al usuario registrar y consultar información financiera personal como cuentas, gastos, categorías y presupuestos. Los datos capturados se procesan para actualizar automáticamente los saldos de las cuentas y generar información resumida para su consulta.

Desde el punto de vista técnico, STASH utiliza una arquitectura local organizada en interfaces, servicios y persistencia mediante SQLite. La versión actual no requiere un servidor ni una API REST.

La aplicación no realiza operaciones bancarias reales ni establece conexión automática con instituciones financieras. El registro de movimientos se realiza manualmente por el usuario.

## Objetivo general

Desarrollar una aplicación móvil multiplataforma para dispositivos Android e iOS mediante React Native, que permita administrar información financiera personal a través del registro y procesamiento de ingresos, gastos, cuentas y presupuestos, implementando una arquitectura organizada, persistencia de datos y control de versiones colaborativo.

## Principales funcionalidades

Las principales funcionalidades implementadas en STASH son:

- Registro e inicio de sesión de usuarios.
- Gestión de cuentas personales, como efectivo, débito, crédito y ahorro.
- Registro de gastos y ajustes de saldo de cuentas.
- Clasificación de movimientos mediante categorías.
- Actualización automática del saldo de cada cuenta y del balance general.
- Consulta del historial de movimientos.
- Gestión de presupuestos mensuales por categoría, con cálculo automático del consumo.
- Gestión de metas de ahorro.
- Recordatorios locales configurables.
- Visualización de reportes y distribución de gastos por categoría y exportación en PDF.


## Tecnologías utilizadas

Para el desarrollo del proyecto se utiliza:

- React Native.
- TypeScript.
- Node.js.
- Expo y Expo Router.
- Expo SecureStore y Expo Notifications.
- SQLite.
- Git.
- GitHub.

React Native y Expo permiten desarrollar la aplicación para Android e iOS utilizando una misma base de código. Git y GitHub se utilizan para el control de versiones y la colaboración entre los integrantes del equipo mediante ramas, commits y pull requests.

## Requisitos previos

Antes de comenzar a trabajar con el proyecto se recomienda contar con:

- Git instalado en el equipo.
- Una cuenta de GitHub.
- Visual Studio Code.
- Node.js.
- npm.
- Android Studio para el emulador de Android.
- Expo para ejecutar y probar la aplicación durante el desarrollo.

## Instalación y ejecución

```bash
git clone https://github.com/sarizepam/Stash.git
cd Stash
npm ci
npx expo start
```

Presionar `a` para Android o `i` para el simulador de iOS (requiere macOS y Xcode). También se puede escanear el QR con Expo Go en un dispositivo compatible. Si la conexión local falla, ejecutar `npx expo start --tunnel`.

La base de datos se inicializa automáticamente al abrir STASH. Las versiones exactas de las dependencias se encuentran en `package.json` y `package-lock.json`. Consultar la [guía de instalación](docs/instalacion.md) para requisitos y compilación APK.

## Control de versiones

El proyecto utiliza **Git y GitHub** para administrar los cambios realizados en el código fuente.

Cada integrante del equipo podrá trabajar en ramas independientes y posteriormente integrar sus cambios mediante **Pull Requests**, permitiendo revisar las modificaciones antes de incorporarlas a la versión principal del proyecto.


## Arquitectura del sistema


### 1. Cliente móvil

La interfaz de usuario fue desarrollada con **React Native y Expo**.

Esta capa será responsable de:

- Mostrar las diferentes pantallas de la aplicación.
- Capturar la información ingresada por el usuario.
- Gestionar la navegación entre pantallas.
- Validar datos básicos antes de guardarlos localmente.
- Utilizar los servicios y funciones de acceso a SQLite.
- Mostrar saldos, movimientos, cuentas y reportes.

La misma base de código se utiliza para generar la aplicación en Android e iOS.



### 2. Servicios y almacenamiento local

El código de `src/services/` gestiona sesiones, recordatorios y exportación de reportes. `src/database/database.ts` inicializa `stash.db` y contiene las consultas y operaciones financieras. No existe sincronización entre dispositivos en el MVP actual.

## Desarrollo multiplataforma

STASH está diseñada para funcionar en los sistemas operativos móviles **Android e iOS**.

Para evitar desarrollar dos aplicaciones independientes, se utiliza **React Native**, framework que permite construir interfaces móviles nativas utilizando JavaScript.

Con React Native, la mayor parte del código se comparte entre ambas plataformas:

```text
               Código fuente STASH
                       |
                React Native + Expo
                  /             \
             Android            iOS
```

## Estructura de directorios

```text
Stash/
├── src/
│   ├── app/          # Pantallas y navegación
│   ├── database/     # Persistencia SQLite
│   ├── services/     # Sesiones, notificaciones y PDF
│   └── theme/        # Temas de interfaz
├── assets/           # Recursos gráficos
├── docs/             # Documentación
├── tests/            # Plan y resultados de pruebas
├── app.json
├── package.json
└── README.md
```

## Documentación complementaria

- [Manual de usuario](docs/manual_usuario.md)
- [Documentación técnica](docs/documentacion_tecnica.md)
- [Arquitectura y modelo de datos](docs/arquitectura.md)
- [Instalación y compilación](docs/instalacion.md)
- [Guía de contribución](docs/contribucion.md)
- [Plan de pruebas](tests/plan_pruebas.md)
- [Resultados de pruebas](tests/resultados_pruebas.md)

## Autores y licencia

Proyecto integrador académico desarrollado por:

- **Sarah Gabriela Hernández Castillo**
- **Annie Lucía Carruyo Fernández**
- **Ximena Ramírez Salinas**
- **Angel Gabriel Flores González**

La autoría corresponde a los integrantes del equipo STASH. El desarrollo se realizó de manera colaborativa, con responsabilidades distribuidas en programación, diseño, documentación e integración del proyecto.

**Licencia:** MIT. Consulta el archivo `LICENSE` incluido en la raíz del repositorio para conocer los términos de uso, modificación y distribución del software.

## Alcance y limitaciones

STASH es una aplicación móvil multiplataforma desarrollada con React Native y Expo, orientada a facilitar la administración de las finanzas personales. Su objetivo es permitir que los usuarios organicen sus cuentas, registren y consulten gastos, administren presupuestos, establezcan metas de ahorro y visualicen reportes de sus movimientos financieros.

La versión entregada incluye registro e inicio de sesión, gestión de cuentas y categorías, administración de gastos, presupuestos, metas de ahorro, reportes gráficos, exportación de reportes en PDF y notificaciones locales personalizables.

La información se almacena localmente mediante SQLite, por lo que no existe sincronización automática entre dispositivos ni respaldo remoto en la nube. Asimismo, los movimientos financieros requieren el registro manual por parte del usuario y los ingresos no cuentan con un módulo independiente de registro e historial; los ajustes de saldo permiten actualizar el dinero disponible en las cuentas.

STASH constituye un prototipo académico funcional. Entre sus posibles mejoras futuras se encuentran la implementación de almacenamiento en la nube, sincronización entre dispositivos y ampliación de las opciones de administración financiera.