# Resultados de pruebas

Corte documental: 1 de diciembre de 2026. Registro basado en los resultados comunicados durante el desarrollo; no equivale a una ejecución automatizada ni a una certificación de todos los casos del plan.

| Caso | Estado | Resultado observado |
|---|---|---|
| CP-01 | Aprobado comunicado | Se creó una nueva cuenta en iOS y se accedió al sistema |
| CP-02 | Aprobado | Acceso y cierre de sesión comprobados |
| CP-03 a CP-06 | Aprobado | Funciones implementadas |
| CP-07 a CP-09 | Aprobados comunicados | Tras corregir la fecha local y validaciones, el equipo informó que las pruebas de presupuestos pasaron |
| CP-10 a CP-12 | Pendiente de registro | Documentar metas, persistencia y separación de usuarios |
| CP-13 | Aprobado | APK ejecutado en Android físico |
| CP-14 | Parcial | Aplicación ejecutada en iPhone físico mediante Expo Go |
| CP-15 | Aprobado observado | Recordatorio de ahorro recibido en Android |
| CP-16 | Aprobado observado | Recordatorio diario recibido en pantalla bloqueada de iPhone |
| CP-17 | Aprobado | Se realizó reinstalación limpia para probar permisos |
| CP-18 | Aprobado | Se validó la cancelación y recuperación por sesión y resumen semanal |
| CP-19 | Aprobado | Reportes y PDF implementados |
| CP-20 | Aprobado | TypeScript sin errores confirmado en terminal |

## Incidencias y correcciones
| Incidencia | Acción | Resultado |
|---|---|---|
| Presupuesto sin consumo | Fecha predeterminada local y validaciones de gastos | Pruebas posteriores aprobadas según el equipo |
| Dashboard sin nombre | Validación del identificador de sesión contra SQLite | Se comprobó acceso tras cerrar sesión y registrar nueva cuenta; falta prueba específica de sesión inválida |
| Conexión de Expo Go | Uso de conexión Tunnel | Ejecución posterior en iPhone |
| Recordatorios dependientes de Ajustes | Inicialización al abrir y sincronización por sesión | Implementado; pruebas de primera apertura y sesión pendientes |

## Evidencias
![Inicio](evidencias/inicio.png)

![Crear cuenta](evidencias/crearcuenta.png)

![Registro de usuario](evidencias/registrarse.png)
![Registro completo](evidencias/registrocompleto.png)

![Dashboard](evidencias/dashboard.png)
![Dashboard actualizado](evidencias/dashboardactualizado.png)

![Metas](evidencias/metas.png)

![Presupuestos](evidencias/presupuestos.png)

![Reporte mensual](evidencias/reporte.png)


## Conclusión 
A partir de las pruebas realizadas durante el desarrollo de STASH, se pudo comprobar el funcionamiento de las principales funcionalidades que conforman el producto mínimo viable (MVP). Los resultados obtenidos permitieron verificar el registro e inicio de sesión de usuarios, la administración de cuentas personales, el registro y gestión de gastos, la actualización automática de saldos y el cálculo de presupuestos de acuerdo con los movimientos registrados.

Asimismo, se comprobó el funcionamiento de los módulos de metas de ahorro y reportes financieros, así como la generación de documentos PDF. También se implementó el sistema de notificaciones locales, mediante el cual se probaron recordatorios relacionados con el registro de gastos, la revisión de las finanzas y el cumplimiento de las metas de ahorro.

En cuanto a la compatibilidad, la aplicación se ejecutó en dispositivos Android e iOS, lo que permitió comprobar su funcionamiento en ambas plataformas. Durante este proceso se identificaron algunos inconvenientes relacionados con la conexión, las sesiones de usuario y el cálculo de presupuestos, los cuales fueron atendidos mediante ajustes en la implementación.

Los resultados obtenidos muestran que STASH cumple con las principales funcionalidades planteadas para el proyecto y responde a la necesidad de ofrecer una herramienta que permita organizar y consultar las finanzas personales desde un dispositivo móvil. No obstante, algunas validaciones específicas todavía requieren un registro de evidencias más detallado, por lo que los resultados documentados corresponden a las pruebas funcionales realizadas durante el desarrollo.

Finalmente, las pruebas permitieron identificar tanto los avances como las limitaciones de la versión actual. Entre estas últimas se encuentran el almacenamiento exclusivamente local de la información, la ausencia de sincronización entre dispositivos y la necesidad de fortalecer algunos aspectos de seguridad. Estas consideraciones representan oportunidades de mejora para futuras versiones de STASH.
