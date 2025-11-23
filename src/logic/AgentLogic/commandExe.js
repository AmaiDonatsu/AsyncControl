import { executeCommand } from "../api/apiAsyncServer";

const interpreter = async (command, keyId, dispatch) => {
    let parsedCommand = command;
    if (typeof command === 'string') {
        const jsonBlockMatch = command.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonBlockMatch) {
            command = jsonBlockMatch[1];
        } else {
            const firstBrace = command.indexOf('{');
            const lastBrace = command.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1) {
                command = command.substring(firstBrace, lastBrace + 1);
            }
        }

        try {
            parsedCommand = JSON.parse(command);
        } catch (jsonError) {
            // If JSON.parse fails, try to convert JS object literal to valid JSON
            try {
                const jsonString = command
                    .replace(/(\w+):/g, '"$1":')  // Add quotes to unquoted keys
                    .replace(/'/g, '"');           // Replace single quotes with double
                parsedCommand = JSON.parse(jsonString);
            } catch (finalError) {
                console.error("Error parsing command:", finalError);
                dispatch({ 
                    type: "controlDevice/addFilteredCommand", 
                    payload: {
                        command: command,
                        error: finalError.message,
                        timestamp: Date.now(),
                        keyId
                    } 
                });
                throw new Error("Invalid JSON format: " + finalError.message);
            }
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