/**
 * @deprecated Este módulo está deprecado.
 * El parsing de comandos Python/JSON se ha movido al servidor.
 * Este archivo se mantiene temporalmente por referencia pero no se usa activamente.
 */

import { executeCommand } from "../api/apiAsyncServer";

/**
 * Converts Python-like function syntax to JSON command format
 * Examples:
 *   tap(x=360, y=640) -> {type: "command", command: "tap", x: 360, y: 640}
 *   swipe(startX=360, startY=1000, endX=360, endY=300) -> {type: "command", command: "swipe", ...}
 *   inputText(text="hello") -> {type: "command", command: "inputText", text: "hello"}
 */
const parsePythonCommand = (pythonCommand) => {
    // Remove code blocks if present
    let cleanCommand = pythonCommand.trim();
    const pythonBlockMatch = cleanCommand.match(/```python\s*([\s\S]*?)\s*```/);
    if (pythonBlockMatch) {
        cleanCommand = pythonBlockMatch[1].trim();
    }

    // Split by newline to handle multiple commands
    const lines = cleanCommand.split(/\r?\n/).filter(line => line.trim());
    const commands = [];

    for (const line of lines) {
        // Match function pattern: functionName(arg1=value1, arg2=value2, ...)
        const functionMatch = line.trim().match(/^(\w+)\s*\((.*?)\)\s*$/);

        if (!functionMatch) {
            throw new Error(`Invalid Python command syntax: ${line.trim()}`);
        }

        const functionName = functionMatch[1];
        const argsString = functionMatch[2].trim();

        // Build base JSON structure
        const jsonCommand = {
            type: "command",
            id: `cmd-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            command: functionName
        };

        // Parse arguments if present
        if (argsString) {
            // Split by comma but respect strings with commas inside
            const args = [];
            let currentArg = '';
            let insideString = false;
            let stringChar = null;

            for (let i = 0; i < argsString.length; i++) {
                const char = argsString[i];

                if ((char === '"' || char === "'") && (i === 0 || argsString[i - 1] !== '\\')) {
                    if (!insideString) {
                        insideString = true;
                        stringChar = char;
                    } else if (char === stringChar) {
                        insideString = false;
                        stringChar = null;
                    }
                }

                if (char === ',' && !insideString) {
                    args.push(currentArg.trim());
                    currentArg = '';
                } else {
                    currentArg += char;
                }
            }
            if (currentArg.trim()) {
                args.push(currentArg.trim());
            }

            // Parse each argument (key=value)
            args.forEach(arg => {
                const match = arg.match(/^(\w+)\s*=\s*(.+)$/);
                if (match) {
                    const key = match[1];
                    let valueStr = match[2].trim();
                    let value;

                    // Parse value type
                    if (valueStr.startsWith('"') && valueStr.endsWith('"')) {
                        // String with double quotes
                        value = valueStr.slice(1, -1);
                    } else if (valueStr.startsWith("'") && valueStr.endsWith("'")) {
                        // String with single quotes
                        value = valueStr.slice(1, -1);
                    } else if (valueStr === 'true' || valueStr === 'True') {
                        value = true;
                    } else if (valueStr === 'false' || valueStr === 'False') {
                        value = false;
                    } else if (valueStr === 'null' || valueStr === 'None') {
                        value = null;
                    } else if (!isNaN(Number(valueStr))) {
                        // Number
                        value = Number(valueStr);
                    } else {
                        // Default to string if type is unclear
                        value = valueStr;
                    }

                    jsonCommand[key] = value;
                }
            });
        }
        commands.push(jsonCommand);
    }

    return commands.length === 1 ? commands[0] : commands;
};

const interpreter = async (command, keyId, dispatch) => {
    let parsedCommand = command;
    if (typeof command === 'string') {
        // First, try to parse as Python function syntax
        try {
            const trimmedCommand = command.trim();
            // Check if it looks like a Python function call (single or multiple)
            if (/^\w+\s*\(.*\)/.test(trimmedCommand) || /```python\s*[\s\S]*```/.test(trimmedCommand)) {
                console.log("Detected Python syntax, converting to JSON...");
                parsedCommand = parsePythonCommand(command);
                console.log("Converted to JSON:", JSON.stringify(parsedCommand, null, 2));
            } else {
                // Try to parse as JSON (legacy support)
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
                            .replace(/(\w+):/g, '"$1":')
                            .replace(/'/g, '"');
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
                        throw new Error("Invalid command format: " + finalError.message);
                    }
                }
            }
        } catch (parseError) {
            console.error("Error parsing Python command:", parseError);
            dispatch({
                type: "controlDevice/addFilteredCommand",
                payload: {
                    command: command,
                    error: parseError.message,
                    timestamp: Date.now(),
                    keyId
                }
            });
            throw parseError;
        }
    }

    const commands = Array.isArray(parsedCommand) ? parsedCommand : [parsedCommand];
    const results = [];

    for (const cmd of commands) {
        if (cmd.test) {
            const testArgs = cmd.test || {};
            results.push(await executeCommand("test-command", testArgs));
            continue;
        }

        if (cmd.command === 'await') {
            const duration = cmd.duration || 2000;
            dispatch({ type: "agentActionProcess/setAwaitingActions", payload: { keyId, awaiting: true } });
            await new Promise(resolve => setTimeout(resolve, duration));
            dispatch({ type: "agentActionProcess/setAwaitingActions", payload: { keyId, awaiting: false } });
            results.push({ status: "success" });
            continue;
        }

        const randomId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const commandWithMeta = {
            command: JSON.stringify(cmd), // Convert to JSON string for transmission
            status: 'sent',
            id: randomId,
            keyId,
            timestamp: Date.now(),
        };
        dispatch({ type: "controlDevice/addNewCommand", payload: commandWithMeta });

        results.push({
            status: "success",
            commandId: randomId,
            commandType: cmd.command
        });
    }

    return results.length === 1 ? results[0] : results;
};

export default interpreter;