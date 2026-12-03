# Arquitectura y modelo de datos

STASH utiliza una arquitectura local con separación de presentación, servicios y acceso a datos. No implementa actualmente un servidor Express ni una API REST. Los diagramas se expresan en Mermaid para visualizarlos directamente en GitHub.

## Arquitectura lógica

```mermaid
flowchart TD
    U[Usuario Android o iOS] --> UI[React Native y Expo Router]
    UI --> M[Módulos financieros y perfil]
    M --> DB[Funciones de database.ts]
    DB --> SQL[(SQLite stash.db)]
    UI --> S[Servicio de sesión]
    S --> DB
    S --> K[(SecureStore)]
    UI --> N[Servicio de notificaciones]
    N --> K
    N --> OS[Notificaciones del sistema]
    M --> P[Exportación PDF]
```

## Modelo relacional

```mermaid
erDiagram
    USUARIOS ||--o{ CUENTAS : posee
    USUARIOS ||--o{ CATEGORIAS : define
    USUARIOS ||--o{ GASTOS : registra
    USUARIOS ||--o{ PRESUPUESTOS : establece
    USUARIOS ||--o{ METAS : crea
    CUENTAS ||--o{ GASTOS : financia
    CATEGORIAS o|--o{ GASTOS : clasifica
    CATEGORIAS o|--o{ PRESUPUESTOS : delimita
    USUARIOS {
        INTEGER id PK
        TEXT nombre
        TEXT correo UK
        TEXT password
        TEXT foto_perfil
    }
    CUENTAS {
        INTEGER id PK
        INTEGER usuario_id FK
        TEXT nombre
        TEXT tipo
        REAL saldo_inicial
        REAL saldo_actual
        TEXT color
    }
    CATEGORIAS {
        INTEGER id PK
        INTEGER usuario_id FK
        TEXT nombre
        TEXT color
    }
    GASTOS {
        INTEGER id PK
        INTEGER usuario_id FK
        INTEGER cuenta_id FK
        INTEGER categoria_id FK
        REAL monto
        TEXT fecha
        TEXT nota
    }
    PRESUPUESTOS {
        INTEGER id PK
        INTEGER usuario_id FK
        INTEGER categoria_id FK
        REAL monto_limite
        TEXT periodo
    }
    METAS {
        INTEGER id PK
        INTEGER usuario_id FK
        TEXT nombre
        REAL monto_objetivo
        REAL monto_acumulado
    }
```

Las relaciones corresponden al esquema revisado de `database.ts`. Las categorías pueden quedar nulas al eliminarse (`ON DELETE SET NULL`); las relaciones de usuario y cuenta se declaran con `ON DELETE CASCADE`. Los presupuestos se calculan a partir de los gastos coincidentes, no mediante una relación directa de clave foránea entre ambos.

## Flujo de registro de gasto

```mermaid
flowchart TD
    A[Capturar gasto] --> B{Datos válidos}
    B -->|No| C[Mostrar mensaje de error]
    B -->|Sí| D[Validar sesión y cuenta]
    D --> E[Iniciar transacción SQLite]
    E --> F[Insertar gasto]
    F --> G[Descontar saldo]
    G --> H{Operación exitosa}
    H -->|No| I[Revertir transacción]
    H -->|Sí| J[Guardar cambios]
    J --> K[Actualizar resumen e historial]
    J --> L[Consultar presupuestos por mes y categoría]
```

El diagrama representa el flujo lógico de la operación, no una captura de ejecución. El presupuesto se recalcula al consultar la pantalla.
