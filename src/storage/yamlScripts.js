import db from './db';

async function addYamlScript(name, content) {
    const timestamp = Date.now();
    const id = await db.yamlScripts.add({ name, content, timestamp });
    return id;
};

async function getYamlScriptById(id) {
    // Try to find by primary key first (if number), then by name
    if (typeof id === 'number') {
        return await db.yamlScripts.get(id);
    }
    return await db.yamlScripts.where('name').equals(id).first();
};

async function getAllYamlScripts() {
    return await db.yamlScripts.toArray();
};
async function deleteYamlScript(id) {
    return await db.yamlScripts.delete(id);
};

async function existsYamlScript(id) {
    if (typeof id === 'number') {
        const script = await db.yamlScripts.get(id);
        return !!script;
    }
    const script = await db.yamlScripts.where('name').equals(id).first();
    return !!script;
}

export { addYamlScript, getYamlScriptById, getAllYamlScripts, deleteYamlScript, existsYamlScript };