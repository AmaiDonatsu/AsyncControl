import Dexie from "dexie";
const db = new Dexie("AsyncControlDB");

db.version(1).stores({
    mensajes: '++id, sender, timestamp, sessionId, content, flag',
    datos_de_procesos: '++id, processId, agentId, context, input, output, timestamp, iteration',
    reports_analyst: '++id, reportId, content, timestamp',
    yamlScripts: '++id, name, content, timestamp',
});

export default db;