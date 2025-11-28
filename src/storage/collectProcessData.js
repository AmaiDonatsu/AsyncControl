import db from './db.js';

async function addProcessData(processData) {
    const { processId, agentId, context, input, output, iteration } = processData;
    await db.datos_de_procesos.add({
        processId,
        agentId,
        context,
        input,
        output,
        iteration,
        timestamp: new Date().toISOString()
    });
}

async function getProcessDataByProcessId(processId) {
    const records = await db.datos_de_procesos
        .where('processId')
        .equals(processId)
        .sortBy('timestamp');
    return records;
}

async function getProcessDataIds() {
    const records = await db.datos_de_procesos.toArray();
    const processIds = [...new Set(records.map(record => record.processId))];
    return processIds;
}

export { addProcessData, getProcessDataByProcessId, getProcessDataIds };