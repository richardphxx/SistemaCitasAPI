# Sistema de Gestión de Citas Médicas — API REST

**Evidencia GA7-220501096-AA5-EV03: Diseño y desarrollo de servicios web – proyecto**

Richard Medina | ADSO | Ficha 3186644 | SENA

## Diseño y alcance

Esta API implementa los servicios de registro e ingreso, consulta de especialidades y médicos, disponibilidad, agendamiento, consulta, reprogramación y cancelación de citas, así como la consulta de estados de entrega de medicamentos para el paciente y el médico autorizado. Se aprovechan las reglas de negocio de la evidencia GA7-AA3-EV01, las rutas del front-end React de GA7-AA4-EV03 y el manejo de contraseñas de GA7-AA5-EV01.

El caso de AA5-EV01 utilizaba usuario y contraseña; el proyecto utiliza correo y clave para conservar el formulario y contrato de la evidencia React. La sesión mediante cookie permite usar los servicios protegidos.

Se entrega una API independiente de la interfaz gráfica. Los datos ficticios se conservan en el archivo local datos/sistema.json entre ejecuciones; las sesiones solo duran hasta cerrar sesión, vencer o reiniciar el servidor. Se mantiene la separación entre API, lógica de negocio y repositorio, para facilitar una futura integración MySQL.

## Requisitos y ejecución (Windows)

Node.js 22 o superior. Abra la carpeta SistemaCitasAPI en VS Code y ejecute:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd start
```

API disponible en http://127.0.0.1:3002. Mantenga la terminal abierta. En Linux/macOS use npm en lugar de npm.cmd.

La ruta GET / informa disponibilidad. Las rutas y ejemplos completos se encuentran en **docs/ENDPOINTS.md**. El archivo solicitudes.http permite preparar peticiones en clientes REST compatibles.

### Cuentas ficticias

| Rol | Correo | Clave | Acceso |
| --- | --- | --- | --- |
| Paciente | demo@correo.com | Demo1234 | Citas propias y tres medicamentos de prueba |
| Médico 1 | medico@correo.com | Medico1234 | Dra. Ana Pérez (idMedico 1), con paciente de ejemplo autorizado |
| Médico 2 | medico2@correo.com | Medico1234 | Dr. Carlos Díaz (idMedico 2), inicialmente sin autorización del paciente de ejemplo |

Las otras especialidades y médicos se incluyen en el catálogo para agendamiento; solo se crean dos cuentas médicas ficticias para demostrar permisos. El registro público crea pacientes, no médicos. La regla de autorización de demostración permite consultar medicamentos si existe una autorización registrada o una cita confirmada que vincula al médico con el paciente. Al cancelarla o cambiar de médico, el vínculo que dependía únicamente de esa cita se revoca.

## Estructura

- src/app.js: rutas HTTP, validaciones, sesiones y control por rol.
- src/servicio-citas.js: reglas de citas y horarios reutilizadas.
- src/contrasenas.js: scrypt y verificación de credenciales.
- src/repositorio.js: persistencia local para pruebas.
- src/servidor.js: arranque del servidor.
- docs/ENDPOINTS.md: documentación de los 16 endpoints.
- solicitudes.http: ejemplos de solicitudes.
- test/api.test.js: pruebas automatizadas de integración HTTP.
- PRUEBAS.md: resultados obtenidos.

Se aplican nombres descriptivos, camelCase, PascalCase para clases, comentarios y separación de responsabilidades.

## Relación con el proyecto

| Requerimiento / caso de uso | Servicio |
| --- | --- |
| Registrar e iniciar sesión | Registro y sesión |
| Consultar especialidades y médicos | Catálogo y horarios |
| Agendar, consultar, reprogramar y cancelar citas | Citas |
| Consultar medicamentos propios | Medicamentos del paciente |
| Verificar entrega de medicamentos de pacientes autorizados | Pacientes y medicamentos por paciente |

El modelo conserva Paciente, Médico, Especialidad y Cita, con identificadores y estados. Los registros de seguimiento contienen idPaciente, medicamento y estado de entrega. Se aplica la misma estructura de citas usada en el front-end React, de modo que la migración a esta API no exige cambiar sus rutas de paciente.

## Límites del ejercicio

No es un servicio clínico listo para producción: no usa MySQL en esta entrega, no se conecta a inventario real, no registra datos reales, carece de infraestructura HTTPS y de límites de intentos de acceso de producción. La autorización basada en una cita es una regla de demostración que deberá validarse contra los permisos clínicos reales. No se implementa edición de inventario ni dispensación: el requisito levantado es consultar el estado, y los tres estados son datos ficticios precargados. No se exponen hashes ni claves en las respuestas. El servidor escucha únicamente en 127.0.0.1 y el almacenamiento local admite un proceso de escritura.

## Versionamiento

Git conserva el historial de elaboración. El enlace en ENLACE_REPOSITORIO.txt se completa con el repositorio real al publicarlo. El ZIP debe excluir node_modules y datos de ejecución.
