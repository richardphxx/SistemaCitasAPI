import { mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { generarHash } from "./contrasenas.js";

const MEDICOS = [
    { id: 1, nombre: "Dra. Ana Pérez", especialidad: "Medicina general" },
    { id: 2, nombre: "Dr. Carlos Díaz", especialidad: "Medicina general" },
    { id: 3, nombre: "Dra. Laura Gómez", especialidad: "Odontología" },
    { id: 4, nombre: "Dr. Andrés Ruiz", especialidad: "Pediatría" }
];

async function datosIniciales() {
    const cuentas = [
        { id: 1, rol: "paciente", nombre: "Usuario de ejemplo", cedula: "1000000000", nacimiento: "2000-01-01", correo: "demo@correo.com", ...await generarHash("Demo1234") },
        { id: 2, rol: "medico", idMedico: 1, nombre: MEDICOS[0].nombre, correo: "medico@correo.com", ...await generarHash("Medico1234") },
        { id: 3, rol: "medico", idMedico: 2, nombre: MEDICOS[1].nombre, correo: "medico2@correo.com", ...await generarHash("Medico1234") }
    ];
    return {
        cuentas, medicos: MEDICOS, citas: [],
        autorizaciones: [{ idMedico: 1, idPaciente: 1 }],
        medicamentos: [
            { id: 1, idPaciente: 1, nombre: "Medicamento A", estado: "Entregado" },
            { id: 2, idPaciente: 1, nombre: "Medicamento B", estado: "No reclamado" },
            { id: 3, idPaciente: 1, nombre: "Medicamento C", estado: "No hay en bodega" }
        ],
        siguienteCuenta: 4, siguienteCita: 1
    };
}

// Repositorio de demostración, persistente en JSON. Un único proceso escribe el archivo.
export class RepositorioLocal {
    static async abrir(archivo) {
        mkdirSync(dirname(archivo), { recursive: true });
        try {
            const estado = JSON.parse(readFileSync(archivo, "utf8"));
            for (const clave of ["cuentas", "medicos", "citas", "autorizaciones", "medicamentos"]) {
                if (!Array.isArray(estado[clave])) throw new Error("Datos locales inválidos.");
            }
            return new RepositorioLocal(archivo, estado);
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
            const repo = new RepositorioLocal(archivo, await datosIniciales());
            repo.persistir(repo.estado);
            return repo;
        }
    }
    constructor(archivo, estado) { this.archivo = archivo; this.estado = estado; }
    persistir(estado) {
        const temporal = this.archivo + "." + randomUUID() + ".tmp";
        try {
            writeFileSync(temporal, JSON.stringify(estado, null, 2), { mode: 0o600, flag: "wx" });
            renameSync(temporal, this.archivo);
        } finally { rmSync(temporal, { force: true }); }
    }
    modificar(accion) {
        const copia = structuredClone(this.estado);
        const resultado = accion(copia);
        this.persistir(copia);
        this.estado = copia;
        return structuredClone(resultado);
    }
    buscarCuenta(correo) { return this.estado.cuentas.find(c => c.correo === correo); }
    buscarCuentaId(id) { return this.estado.cuentas.find(c => c.id === id); }
    registrarCuenta(datos) {
        if (this.estado.cuentas.some(c => c.correo === datos.correo || c.cedula === datos.cedula)) return null;
        return this.modificar(e => {
            const cuenta = { ...datos, id: e.siguienteCuenta++, rol: "paciente" };
            e.cuentas.push(cuenta);
            return cuenta;
        });
    }
    async listarMedicos() { return structuredClone(this.estado.medicos); }
    async listarCitas() { return structuredClone(this.estado.citas); }
    async guardar(cita) {
        return this.modificar(e => {
            if (cita.id === 0) {
                const nueva = { ...cita, id: e.siguienteCita++ };
                e.citas.push(nueva);
                return nueva;
            }
            const indice = e.citas.findIndex(c => c.id === cita.id && c.idPaciente === cita.idPaciente);
            if (indice < 0) throw new Error("Cita no encontrada.");
            e.citas[indice] = cita;
            return cita;
        });
    }
    // El médico consulta solo pacientes vinculados por autorización de ejemplo o cita confirmada.
    pacientesAutorizados(idMedico) {
        const ids = new Set([
            ...this.estado.autorizaciones.filter(a => a.idMedico === idMedico).map(a => a.idPaciente),
            ...this.estado.citas.filter(c => c.medico.id === idMedico && c.estado === "Confirmada").map(c => c.idPaciente)
        ]);
        return this.estado.cuentas.filter(c => c.rol === "paciente" && ids.has(c.id)).map(c => ({ id: c.id, nombre: c.nombre }));
    }
    medicamentosPaciente(idPaciente) {
        return this.estado.medicamentos.filter(m => m.idPaciente === idPaciente).map(({ id, nombre, estado }) => ({ id, nombre, estado }));
    }
}
