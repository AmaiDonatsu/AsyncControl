import  { agentClassifier, agentSummaryzer, agentVerifier, comandsWriter } from "../api/aiRequest.js";
import onSendMessage, { getActualFrame } from "../messages/sendMessageAndGetResponseProcess.js";
import { executeCommand } from "../api/apiAsyncServer.js";
import interpreter from "./commandExe.js";
import wsManager from "../api/webSocketManager.js";
import { store } from "../redux/store.js";

const agent = async (input, messages, keyId, dispatch) => {
    console.log("Classifying the request...", input);
    const inputForAssistant = {
        role: "user",
        content: input
    };
    
    const kindRequest = await agentClassifier(inputForAssistant);

    const kindRequestType = kindRequest.output_text;
    switch (kindRequestType) {
        case "normal-request":
            console.log("normal-request detected");
            onSendMessage(input, messages, keyId, dispatch);
            break;
        case "context-question":
            console.log("context-question detected");
            onSendMessage(input, messages, keyId, dispatch);
            break;
        case "action-request":
            console.log("action-request detected");
            agentProcess(input, messages, keyId, dispatch);
            break;
        default:
            return "";
    };
};

const agentProcess = async (input, messages, keyId, dispatch) => {
    const agentSumarizerInput = {role: "user", content: input};
    const generalObjective = await agentSummaryzer(agentSumarizerInput);
    const generalObjectiveText = generalObjective.output_text;
    console.log("Summary of the request:", generalObjectiveText);

    let currentFrame = await getActualFrame(keyId);
    let signedImageUrl = currentFrame?.signedUrl;
    console.log("Initial signed image URL:", signedImageUrl);

    let actionCompleted = false;
    const historyChanges = [];
    const MAX_ITERATIONS = 20;
    let currentIteration = 0;

    try {
        await wsManager.getUI(keyId, dispatch, 10000);
        console.log("UI actualizada obtenida después de comando");
    } catch (error) {
        console.error("Error obteniendo UI actualizada:", error);
    }


    while (!actionCompleted && currentIteration < MAX_ITERATIONS) {
        currentIteration++;
        console.log(`\n--- Iteration ${currentIteration} ---`);

        const formattedInput = await inputFormatter(
            generalObjectiveText, 
            historyChanges, 
            signedImageUrl, 
            {currentStep: currentIteration, keyId: keyId}
        );
        console.log("Formatted input for agent:", formattedInput);

        const commandResponse = await comandsWriter(formattedInput);
        const command = commandResponse.output_text;
        console.log("Generated command:", command);
        console
        try {
            const executionResult = await interpreter(command, keyId, dispatch);
            console.log("Execution result:", executionResult);

            historyChanges.push({
                step: currentIteration,
                command: command,
                result: "success", //executionResult.status === "success" ? "success" : `error: ${executionResult.error}`,
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 500));

            try {
                await wsManager.getUI(keyId, dispatch, 10000);
                console.log("UI actualizada obtenida después de comando");
            } catch (error) {
                console.error("Error obteniendo UI actualizada:", error);
            }

            currentFrame = await getActualFrame(keyId);
            signedImageUrl = currentFrame?.signedUrl;
            console.log("Updated image URL after command execution");

        } catch (error) {
            console.error("Error executing command:", error);
            historyChanges.push({
                step: currentIteration,
                command: command,
                result: `execution_error: ${error.message}`,
                timestamp: new Date().toISOString()
            });
            
        }

        const verificationInput = {
            role: "user",
            content: [
                {
                    type: "input_text",
                    text: `# Objective\n${generalObjectiveText}\n\n` +
                        `# Iteration: ${currentIteration}\n\n` +
                        `# History\n${JSON.stringify(historyChanges)}\n\n` +
                        `# Verification\nCheck if the objective has been completed based on current UI state.`
                },
                {
                    type: "input_image",
                    image_url: signedImageUrl
                }
            ]
        };

        const verificationStatus = await agentVerifier(verificationInput);
        const verificationStatusText = verificationStatus.output_text;
        actionCompleted = (verificationStatusText.toLowerCase().includes("true") || 
                          verificationStatusText.toLowerCase().includes("true."));

        console.log("Verification status:", verificationStatusText);

        if (actionCompleted) {
            console.log("✅ Action completed successfully!");
            break;
        }

        if (currentIteration > 5) {
            const recentCommands = historyChanges.slice(-3).map(h => h.command);
            const isRepeating = new Set(recentCommands).size === 1; // todos iguales
            
            if (isRepeating) {
                console.log("⚠️ Agent seems stuck, repeating same command. Aborting.");
                break;
            }
        }
    }

    if (currentIteration >= MAX_ITERATIONS) {
        console.log("⚠️ Max iterations reached. Action may be incomplete.");
    }

    return {
        success: actionCompleted,
        iterations: currentIteration,
        history: historyChanges,
        finalObjective: generalObjectiveText
    };
};

const inputFormatter = async (generalObjective, historyChanges, signedImageUrl, metadata = {}) => {
    const formattedHistory = historyChanges.length === 0 
        ? "No previous actions taken yet." 
        : historyChanges.map((change, idx) => 
            `${idx + 1}. Command: ${change.command}\n   Result: ${change.result}`
          ).join('\n');

    // Obtener UI actual del estado
    const keyId = metadata.keyId;
    let uiText = "";
    if (keyId) {
        const state = store.getState();
        const uiState = state.connections.ui?.[keyId];
        if (uiState) {
            uiText = `\n\n# UI Hierarchy\n${JSON.stringify(uiState, null, 2)}`;
        }
    }

    const userContent = [
        {
            type: "input_text", 
            text: `# Task Objective\n${generalObjective}\n\n` +
                  `# Iteration: ${metadata.currentStep || historyChanges.length + 1}\n\n` +
                  `# Action History\n${JSON.stringify(formattedHistory)}\n\n` +
                  `# Current UI State\nSee image below for current state after last action.` +
                  uiText
        },
        {
            type: "input_image", 
            image_url: signedImageUrl
        }
    ];
    const message = {role: "user", content: userContent};
    return message;
}


export default agent;

