# Resultados de pruebas — API Sistema de Citas

Las pruebas automatizadas ejecutan peticiones HTTP reales a instancias locales con archivos temporales. No modifican los datos del aprendiz.

| Caso | Resultado |
| --- | --- |
| Disponibilidad, sesión, credenciales erróneas y cierre | Aprobado |
| Registro, validación, duplicados y bloqueo de rol médico | Aprobado |
| Especialidades, filtro de médicos y disponibilidad | Aprobado |
| Agendar, detalle, reprogramar, cancelar e historial | Aprobado |
| Fechas, médicos, horarios, motivos y doble reserva | Aprobado |
| Aislamiento de citas entre pacientes | Aprobado |
| Tres estados y medicamentos propios | Aprobado |
| Consulta de médico autorizado y rechazo del no autorizado | Aprobado |
| Autorización por cita y revocación al cancelarla | Aprobado |
| Persistencia de cuentas y citas; sesiones no persistidas | Aprobado |
| Manejo de JSON, tamaño, formato, ID y rutas inválidas | Aprobado |

Resultado de npm test: 11 pruebas aprobadas, 0 fallidas.
Auditoría de dependencias npm audit: 0 vulnerabilidades detectadas al momento de la elaboración.
