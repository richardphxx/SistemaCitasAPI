import { crearAplicacion } from "./app.js";

const puerto = Number(process.env.PORT || 3002);
const app = await crearAplicacion();
// Solo escucha en el equipo local; todos los registros deben ser ficticios.
app.listen(puerto, "127.0.0.1", () => console.log("API Sistema de Citas: http://127.0.0.1:" + puerto));
