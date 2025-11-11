import  { agentClassifier, agentSummaryzer, agentVerifier, comandsWriter } from "../api/aiRequest.js";
import onSendMessage, { getActualFrame } from "../messages/sendMessageAndGetResponseProcess.js";
import { executeCommand } from "../api/apiAsyncServer.js";

const agent = async (input, messages, keyId, dispatch) => {
    // bloque 1
    console.log("Classifying the request...", input);
    const inputForAssistant = {
        role: "user",
        content: input
    };
    
    const kindRequest = await agentClassifier(inputForAssistant);

    const kindRequestType = kindRequest.output_text;
    // puntuación funcional
    // -- bloque 1 fin --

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
    // paso 1: summaryzer, obtener un resumen como objetivo principal
    const generalObjective = await agentSummaryzer(input);
    const generalObjectiveText = generalObjective.output_text;
    console.log("Summary of the request:", generalObjectiveText);

    // paso 2: obtener entorno actual (imagen inicial)
    let currentFrame = await getActualFrame(keyId);
    let signedImageUrl = currentFrame?.signedUrl;
    console.log("Initial signed image URL:", signedImageUrl);

    // configuración del loop
    let actionCompleted = false;
    const historyChanges = [];
    const MAX_ITERATIONS = 20; // límite de seguridad
    let currentIteration = 0;

    while (!actionCompleted && currentIteration < MAX_ITERATIONS) {
        currentIteration++;
        console.log(`\n--- Iteration ${currentIteration} ---`);

        // paso 1: formatear input para el command writer
        const formattedInput = await inputFormatter(
            generalObjectiveText, 
            historyChanges, 
            signedImageUrl, 
            {currentStep: currentIteration}
        );
        console.log("Formatted input for agent:", formattedInput);

        // paso 2: generar comando basado en UI actual
        const commandResponse = await comandsWriter(formattedInput); // ← le pasas el formattedInput
        const command = commandResponse.output_text;
        console.log("Generated command:", command);

        // paso 3: ejecutar el comando
        try {
            const executionResult = await executeCommand(command);
            console.log("Execution result:", executionResult);

            // guardar en historial con resultado
            historyChanges.push({
                step: currentIteration,
                command: command,
                result: executionResult.success ? "success" : `error: ${executionResult.error}`,
                timestamp: new Date().toISOString()
            });

            // paso 4: esperar un momento para que la UI se actualice
            await new Promise(resolve => setTimeout(resolve, 500)); // ajusta según necesites

            // paso 5: obtener nueva captura de la UI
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
            
            // Opcional: decidir si continuar o abortar
            // break; // descomentar si quieres abortar en error
        }

        // paso 6: verificar si la acción ya está completada
        const verificationInput = {
            objective: generalObjectiveText,
            currentImage: signedImageUrl,
            historyChanges: historyChanges,
            currentIteration: currentIteration
        };

        const verificationStatus = await agentVerifier(verificationInput);
        const verificationStatusText = verificationStatus.output_text;
        actionCompleted = (verificationStatusText.toLowerCase().includes("completada") || 
                          verificationStatusText.toLowerCase().includes("completed"));

        console.log("Verification status:", verificationStatusText);

        if (actionCompleted) {
            console.log("✅ Action completed successfully!");
            break;
        }

        // Opcional: añadir condición de salida si se detecta que está atascado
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

    // retornar resultado final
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

    const userContent = [
        {
            type: "input_text", 
            text: `# Task Objective\n${generalObjective}\n\n` +
                  `# Iteration: ${metadata.currentStep || historyChanges.length + 1}\n\n` +
                  `# Action History\n${formattedHistory}\n\n` +
                  `# Current UI State\nSee image below for current state after last action.`
        },
        {
            type: "input_image", 
            image_url: signedImageUrl
        }
    ];

    return {role: "user", content: userContent};
}


export default agent;

