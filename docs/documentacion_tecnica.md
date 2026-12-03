# Documentación técnica

## Tecnologías y alcance
React Native, TypeScript y Expo permiten compartir código entre Android e iOS. Expo Router organiza las rutas por archivo. Expo SQLite almacena los registros locales; Expo SecureStore conserva el identificador de sesión y preferencias de recordatorios; Expo Notifications programa avisos locales. El servicio de exportación genera reportes PDF. Las dependencias exactas se consultan en `package.json` y `package-lock.json`.

## Organización del código
| Ubicación | Responsabilidad |
|---|---|
| `src/app/_layout.tsx` | Inicialización y navegación |
| `src/app/index.tsx`, `login.tsx`, `register.tsx` | Bienvenida y acceso |
| `src/app/dashboard.tsx`, `menu.tsx`, `profile.tsx` | Resumen, navegación y perfil |
| `src/app/accounts.tsx`, `account-detail.tsx`, `new-account.tsx` | Gestión de cuentas |
| `src/app/transaction.tsx`, `history.tsx`, `expense-detail.tsx` | Registro y consulta de gastos |
| `src/app/categories.tsx`, `new-category.tsx` | Categorías |
| `src/app/budgets.tsx`, `budget-detail.tsx`, `new-budget.tsx` | Presupuestos |
| `src/app/goals.tsx`, `goal-detail.tsx`, `new-goal.tsx` | Ahorro |
| `src/app/reports.tsx`, `settings.tsx` | Reportes y ajustes |
| `src/database/database.ts` | Esquema, consultas y operaciones SQLite |
| `src/services/` | Sesión, notificaciones y exportación |
| `src/theme/` | Temas de interfaz |

## Persistencia y lógica financiera
`initDatabase()` crea las tablas si no existen. La base `stash.db` reside en el almacenamiento de la aplicación. Se utilizan claves primarias, relaciones mediante claves foráneas y consultas parametrizadas. El código inicializa WAL y activa las claves foráneas; debe verificarse su aplicación en todas las conexiones.

`createExpense` registra el gasto y descuenta el saldo en una transacción. `updateExpense` devuelve el monto anterior a su cuenta y descuenta el nuevo monto de la cuenta seleccionada. `deleteExpense` devuelve el importe y elimina el registro. El saldo total es la suma de `saldo_actual` de las cuentas del usuario.

`getBudgets` y `getBudgetById` relacionan los gastos por usuario, categoría y mes. El periodo se guarda como `YYYY-MM` y la fecha de gasto como `YYYY-MM-DD` local. El disponible es límite menos gasto acumulado; el porcentaje es gasto acumulado dividido por límite, multiplicado por 100. Un saldo negativo representa exceso. No se guarda un segundo contador de gastos en presupuestos.

Las metas almacenan objetivo y acumulado de manera independiente. Su progreso es acumulado/objetivo × 100. Los reportes agregan los gastos y saldos; el esquema revisado no contiene una tabla independiente de ingresos.

## Sesiones y notificaciones
La sesión conserva el ID del usuario en SecureStore y valida que exista en SQLite. Las preferencias de recordatorios se guardan por usuario. Al iniciar sesión se intenta recuperar la programación y al cerrar sesión se cancelan los avisos programados. La recepción local fue observada en Android e iOS; la cancelación, restauración y permisos de primera apertura aún requieren pruebas completas.

## Seguridad y limitaciones
El MVP no tiene servidor, conexión bancaria, sincronización ni respaldo remoto. Las contraseñas se almacenan sin hashing en el código revisado; no se deben usar credenciales reales. Antes de una publicación de producción, se requiere mejorar el almacenamiento de credenciales, la protección de datos y las pruebas de aislamiento. No publicar archivos `.db`, `.db-wal`, `.db-shm`, credenciales ni exportaciones privadas.

Consultar [arquitectura](arquitectura.md), [instalación](instalacion.md) y [pruebas](../tests/plan_pruebas.md).
