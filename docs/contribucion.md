# Guía de contribución

El equipo utiliza Git y GitHub para controlar versiones. La rama `main` contiene los cambios integrados; el trabajo se prepara en ramas de desarrollo como `feature/inicio-app`.

## Flujo recomendado

```bash
git switch main
git pull --ff-only origin main
git switch -c feature/nombre-tarea
```

Realizar cambios relacionados con una sola tarea. Revisar las diferencias, ejecutar las comprobaciones y preparar los archivos explícitamente:

```bash
git status --short
git diff
npx tsc --noEmit
npx expo-doctor
git add ruta/del/archivo
git commit -m "feat: descripcion de la funcionalidad"
git push -u origin feature/nombre-tarea
```

Crear un Pull Request hacia `main`, describir el cambio y las pruebas, revisar archivos y conflictos, solicitar revisión cuando corresponda e integrar tras aprobar. Evitar `git push --force` sobre ramas compartidas. Usar `fix:` para correcciones, `docs:` para documentación y `chore:` para mantenimiento.

## Evidencias y tareas
Registrar las tareas pendientes mediante issues cuando sea útil. El historial contiene commits y Pull Requests, incluido el PR #2 sobre notificaciones y mejoras funcionales; confirmar su estado final en GitHub. No inventar revisiones ni incidencias pasadas. Guardar capturas de pruebas con datos ficticios y asociarlas a los resultados correspondientes.

## Archivos excluidos
No subir `node_modules/`, `.expo/`, `.DS_Store`, bases locales, archivos temporales, claves o contraseñas. Conservar el archivo de bloqueo de dependencias. Revisar el contenido preparado antes de cada commit.
