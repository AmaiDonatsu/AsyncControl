import { executeCommand } from "../api/apiAsyncServer";

const interpreter = async (command, keyId, dispatch) => {
    if (command.test) {
        const testArgs = command.test || {};
        return await executeCommand("test-command", testArgs);
    };

    const randomId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const commandWithMeta = {
        command,
        id: randomId,
        status : 'sent',
        keyId,
        timestamp: Date.now(),
    };
    dispatch({ type: "controlDevice/addNewCommand", payload: commandWithMeta });
    return { status: "success" };
};

export default interpreter;