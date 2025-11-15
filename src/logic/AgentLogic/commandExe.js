import { executeCommand } from "../api/apiAsyncServer";

const interpreter = async (command, keyId, dispatch) => {
    // Parse command if it's a string
    let parsedCommand = command;
    if (typeof command === 'string') {
        try {
            parsedCommand = JSON.parse(command);
        } catch (jsonError) {
            // If JSON.parse fails, try to convert JS object literal to valid JSON
            const jsonString = command
                .replace(/(\w+):/g, '"$1":')  // Add quotes to unquoted keys
                .replace(/'/g, '"');           // Replace single quotes with double
            parsedCommand = JSON.parse(jsonString);
        }
    }

    if (parsedCommand.test) {
        const testArgs = parsedCommand.test || {};
        return await executeCommand("test-command", testArgs);
    }

    const randomId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const commandWithMeta = {
        command: JSON.stringify(parsedCommand), // Convert to JSON string for transmission
        status : 'sent',
        id: randomId,
        keyId,
        timestamp: Date.now(),
    };
    dispatch({ type: "controlDevice/addNewCommand", payload: commandWithMeta });
    return { status: "success" };
};

export default interpreter;