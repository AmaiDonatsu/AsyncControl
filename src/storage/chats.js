import db from "./db.js";

/**
 * @param {Object} message 
 * @param {string} sessionId 
 * @returns {Promise<number>} ID del mensaje guardado
 */
async function addMessage(message, sessionId = 'default') {
    const { structure, flag } = message;
    
    await db.mensajes.add({
        sender: structure.role, // 'assistant' o 'user'
        content: structure.content,
        flag: flag,
        timestamp: new Date().toISOString(),
        sessionId: sessionId
    });
}

/**

 * @param {string} sessionId 
 * @returns {Promise<Array>} Array de mensajes
 */
async function getMessagesBySession(sessionId = 'default') {
    const messages = await db.mensajes
        .where('sessionId')
        .equals(sessionId)
        .sortBy('timestamp');
    
    return messages.map(msg => ({
        structure: {
            role: msg.sender,
            content: msg.content
        },
        flag: msg.flag
    }));
}

/**
 * @param {string} sessionId -
 */
async function clearSession(sessionId = 'default') {
    await db.mensajes
        .where('sessionId')
        .equals(sessionId)
        .delete();
}

async function clearAllSessions() {
    await db.mensajes.clear();
};

/**
 * @returns {Promise<Array<string>>} Array de IDs de sesión únicos
 */
async function getAllSessions() {
    const messages = await db.mensajes.toArray();
    const sessions = [...new Set(messages.map(msg => msg.sessionId))];
    return sessions;
}

export { addMessage, getMessagesBySession, clearSession, clearAllSessions, getAllSessions };