# Plan de pruebas funcionales del MVP

Pruebas manuales de caja negra. Utilizar un usuario ficticio, una cuenta con saldo inicial de $1,000 MXN y categorías de prueba. Los casos son escenarios propuestos; consultar los resultados para distinguir los ejecutados de los pendientes.

| ID | Escenario | Procedimiento | Resultado esperado |
|---|---|---|---|
| CP-01 | Registro | Crear usuario válido | Acceso con usuario registrado |
| CP-02 | Inicio de sesión | Introducir credenciales válidas e inválidas | Acceso válido; rechazo de credenciales incorrectas |
| CP-03 | Cuenta | Crear cuenta con $1,000 | Saldo inicial y actual de $1,000 |
| CP-04 | Gasto | Registrar $200 | Saldo de $800 e historial actualizado |
| CP-05 | Edición | Cambiar el gasto a $300 | Saldo de $700 |
| CP-06 | Eliminación | Eliminar gasto de $300 | Saldo de $1,000 |
| CP-07 | Presupuesto | Crear límite $150; registrar gastos $50, $100 y $50 del mismo mes y categoría | Consumo final $200, exceso $50, 133.3 % |
| CP-08 | Aislamiento de presupuesto | Registrar gasto de otra categoría o mes; editar y eliminar gastos coincidentes | Solo cambia el consumo pertinente |
| CP-09 | Fecha inválida | Introducir fecha inexistente | Rechazo del gasto |
| CP-10 | Meta | Crear meta $500, añadir $100, retirar $50 e intentar retirar $100 | Acumulado $50; rechazo del retiro excesivo |
| CP-11 | Persistencia | Cerrar y volver a abrir la app | Registros conservados |
| CP-12 | Aislamiento de usuarios | Crear segundo usuario y cambiar sesión | No aparecen registros del primero |
| CP-13 | Android | Ejecutar app e iniciar navegación | Pantallas accesibles |
| CP-14 | iOS | Ejecutar app en Expo Go | Pantallas accesibles |
| CP-15 | Aviso Android | Programar recordatorio de ahorro | Aviso recibido fuera de la app |
| CP-16 | Aviso iOS | Programar recordatorio diario | Aviso recibido con pantalla bloqueada |
| CP-17 | Primera apertura | Abrir instalación limpia | Solicitud de permiso; rechazo no impide acceso |
| CP-18 | Sesión y avisos | Programar, cerrar sesión, iniciar sesión y revisar horario | Cancelación y recuperación sin duplicados |
| CP-19 | Reportes | Comparar cifras con gastos registrados y exportar PDF | Totales consistentes y PDF legible |
| CP-20 | Validación técnica | Ejecutar `npx tsc --noEmit` y `npx expo-doctor` | Sin errores de tipos y comprobaciones satisfactorias |

Documentar dispositivo, versión de compilación, fecha, resultado observado y captura si está disponible. No considerar una prueba aprobada solamente por estar implementada.
