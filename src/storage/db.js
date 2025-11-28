import Dexie from "dexie";
const db = new Dexie("AsyncControlDB");

db.version(1).stores({
    mensajes: '++id, sender, timestamp, sessionId, content, flag'
});

export default db;