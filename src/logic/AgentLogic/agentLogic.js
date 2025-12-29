/**
 * @deprecated Este módulo está deprecado.
 * La lógica del agente se ha movido al servidor.
 * El frontend ahora usa webSocketManager.sendAgentMessage() para enviar mensajes.
 * Este archivo se mantiene temporalmente por referencia pero no se usa activamente.
 * 
 * Ver: src/logic/hooks/useAgent.js (nueva implementación simplificada)
 * Ver: src/logic/api/webSocketManager.js (método sendAgentMessage)
 */

import {
    agentClassifier, agentSummarizer, agentVerifier, commandsWriter, agentChatSummarizer, agentAuditor,
    agentClassifierGemini, agentSummarizerGemini, agentVerifierGemini, commandsWriterGemini, agentChatSummarizerGemini, agentAuditorGemini,
    smartUISelector, smartScreenshotSelector
} from "../api/aiRequest.js";
import onSendMessage, { getActualFrame, requestAndWaitForUI, getActualUI, sendResponseFromHistory, waitForNextFrame } from "../messages/sendMessageAndGetResponseProcess.js";
import { executeCommand } from "../api/apiAsyncServer.js";
import interpreter from "./commandExe.js";
import wsManager from "../api/webSocketManager.js";
import { addProcessData } from "../../storage/collectProcessData.js";
import { createIaMessage } from "../messages/formatContext.js";
import { formatMessages, messageToGlobalTextStructure } from "../messages/formatMessages.js";
import { store } from "../redux/store.js";
import { AGENT_ACTION_TYPES, CHAT_ACTION_TYPES } from "../utils/constants.js";

const agentType = "agentActionProcess"

const agent = async (input, messages, keyId, dispatch) => {
    const state = store.getState();
    const modelEmbedder = state.systemSettings?.modelEmbedder;
    const isGemini = modelEmbedder === 'google';

    console.log(`Classifying the request... (Model: ${modelEmbedder})`, input);

    const inputForAssistant = {
        role: "user",
        content: input
    };

    const classifierFn = isGemini ? agentClassifierGemini : agentClassifier;

    // formate message history|
    const actualFrame = await getActualFrame(keyId);
    const signedImageUrl = actualFrame?.signedUrl;
    console.log("Signed image URL for classification:", signedImageUrl);

    await requestAndWaitForUI(keyId, dispatch);
    const actualUI = await getActualUI(keyId);
    const userMessage = createIaMessage(input, signedImageUrl, actualUI);
    console.log("User message with context for classification:", userMessage);
    let history = [...formatMessages(messages), userMessage];

    dispatch({
        type: CHAT_ACTION_TYPES.SET_MESSAGES, payload: history.map((message) =>
            messageToGlobalTextStructure(message, message.flag || (message.role === "assistant" ? "botResponse" : "userMessage")))
    });
    //

    dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_CLASSIFIER, payload: { keyId, classificationResult: "", status: "pending" } });
    const kindRequest = await classifierFn(inputForAssistant);
    console.log(`Classification result with ${modelEmbedder}:`, kindRequest.output_text);
    dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_CLASSIFIER, payload: { keyId, classificationResult: kindRequest.output_text, status: "completed" } });

    const kindRequestType = kindRequest.output_text.toLowerCase().trim();
    console.log(`Detected request type: ${kindRequestType}`);
    switch (kindRequestType) {
        case "normal-request": //normal-request normal-request
            console.log("normal-request detected");
            sendResponseFromHistory(history, dispatch);
            break;
        case "context-question":
            console.log("context-question detected");
            sendResponseFromHistory(history, dispatch);
            break;
        case "action-request":
            console.log("action-request detected");
            agentProcess(history, keyId, dispatch);
            break;
        default:
            console.log("Unknown request type detected, defaulting to normal-request");
            return "";
    };
};

const agentProcess = async (history, keyId, dispatch) => {
    // Generar processId único para esta ejecución
    const processId = `process-${Date.now()}-${keyId}`;
    console.log(`🔄 Starting process: ${processId}`);

    // embedder 
    const state = store.getState();
    const modelEmbedder = state.systemSettings?.modelEmbedder;
    const isGemini = modelEmbedder === 'google';
    //

    const summarizerFn = isGemini ? agentSummarizerGemini : agentSummarizer;
    const chatSummarizerFn = isGemini ? agentChatSummarizerGemini : agentChatSummarizer;
    const writerFn = isGemini ? commandsWriterGemini : commandsWriter;
    const verifierFn = isGemini ? agentVerifierGemini : agentVerifier;
    const auditorFn = isGemini ? agentAuditorGemini : agentAuditor;

    const input = history[history.length - 1].content;

    const fullProcessData = [];
    const saveProcessData = async (data) => {
        fullProcessData.push(data);
        await addProcessData(data);
    };

    dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_SUMMARIZER, payload: { keyId, summary: "", status: "pending" } });
    const agentSummarizerInput = { role: "user", content: input };
    const generalObjective = await summarizerFn(agentSummarizerInput);
    const generalObjectiveText = generalObjective.output_text;
    dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_SUMMARIZER, payload: { keyId, summary: generalObjectiveText, status: "completed" } });

    console.log("Summary of the request:", generalObjectiveText);

    // Guardar datos del Summarizer
    await saveProcessData({
        processId,
        agentId: isGemini ? 'agentSummarizerGemini' : 'agentSummarizer',
        context: JSON.stringify({ userInput: input }),
        input: JSON.stringify(agentSummarizerInput),
        output: generalObjectiveText,
        iteration: 0
    });

    dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_CHAT_SUMMARIZER, payload: { keyId, summary: "", status: "pending" } });
    let fullObjective = generalObjectiveText;
    try {
        const chatContextResult = await chatSummarizerFn(history, generalObjectiveText);
        const chatContextText = chatContextResult.output_text;
        console.log("Chat Context to consider:", chatContextText);

        if (chatContextText && !chatContextText.toLowerCase().includes("ninguno") && !chatContextText.toLowerCase().includes("none")) {
            fullObjective = `${generalObjectiveText}\n\n[CONTEXTO ADICIONAL DEL CHAT]: ${chatContextText}`;
        }
        dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_CHAT_SUMMARIZER, payload: { keyId, summary: chatContextText, status: "completed" } });

        // Guardar datos del Chat Summarizer
        await saveProcessData({
            processId,
            agentId: isGemini ? 'agentChatSummarizerGemini' : 'agentChatSummarizer',
            context: JSON.stringify({
                generalObjective: generalObjectiveText,
                historyLength: history.length
            }),
            input: JSON.stringify({ history: history.map(h => ({ role: h.role, contentType: typeof h.content })), summary: generalObjectiveText }),
            output: chatContextText,
            iteration: 0
        });
    } catch (error) {
        console.error("Error in chat summarizer:", error);
        dispatch({ type: AGENT_ACTION_TYPES.STEP_AGENT_CHAT_SUMMARIZER, payload: { keyId, summary: "Error", status: "error" } });
    }

    dispatch({ type: AGENT_ACTION_TYPES.GET_CURRENT_FRAME_STEP, payload: { keyId, status: "pending" } });
    let currentFrame
    let signedImageUrl

    if (Array.isArray(input) && input.some(item => item.type === "input_image")) {
        console.log("Using provided image URL from input for agent process.");
        signedImageUrl = input.find(item => item.type === "input_image").image_url;
    } else {
        console.log("Fetching current frame for agent process.");
        currentFrame = await getActualFrame(keyId);
        signedImageUrl = currentFrame?.signedUrl;
    }

    console.log("Initial signed image URL:", signedImageUrl);
    dispatch({ type: AGENT_ACTION_TYPES.GET_CURRENT_FRAME_STEP, payload: { keyId, status: "completed" } });

    let actionCompleted = false;
    const historyChanges = [];
    let historyUIStates = [];
    let historyScreenshots = [];
    let lastReasoning = "";
    const MAX_ITERATIONS = 50;
    let currentIteration = 0;

    dispatch({ type: AGENT_ACTION_TYPES.GET_CURRENT_UI_STEP, payload: { keyId, status: "pending" } });
    try {
        await wsManager.getUI(keyId, dispatch, 10000);
        dispatch({ type: AGENT_ACTION_TYPES.GET_CURRENT_UI_STEP, payload: { keyId, status: "completed" } });
        console.log("UI actualizada obtenida después de comando");
    } catch (error) {
        dispatch({ type: AGENT_ACTION_TYPES.GET_CURRENT_UI_STEP, payload: { keyId, status: "error" } });
        console.error("Error obteniendo UI actualizada:", error);
    }


    while (!actionCompleted && currentIteration < MAX_ITERATIONS) {
        currentIteration++;
        console.log(`\n--- Iteration ${currentIteration} ---`);
        let touchResponse = null;
        let wayComparation = {};

        const formattedInput = await inputFormatter(
            fullObjective,
            historyChanges,
            signedImageUrl,
            dispatch,
            { currentStep: currentIteration, keyId: keyId, lastReasoning },
            historyUIStates,
            historyScreenshots,
            saveProcessData
        );
        console.log("Formatted input for agent:", formattedInput);
        historyUIStates = formattedInput.historyUI;
        historyScreenshots = formattedInput.historyScreenshots;
        const lastUI = formattedInput.lastUI;
        wayComparation.beforeUI = lastUI;
        const commandResponse = await writerFn(formattedInput.message);
        const fullResponseText = commandResponse.output_text;

        // Preparar contexto para commandsWriter
        const writerContext = {
            signedImageUrl: signedImageUrl ? `image:${signedImageUrl}` : null,
            uiState: lastUI ? `xml:ui_state` : null,
            historyUICount: historyUIStates.length
        };

        // Guardar datos del Commands Writer
        await saveProcessData({
            processId,
            agentId: isGemini ? 'commandsWriterGemini' : 'commandsWriter',
            context: JSON.stringify(writerContext),
            input: JSON.stringify(formattedInput.message),
            output: fullResponseText,
            iteration: currentIteration
        });

        let reasoning = "";
        let command = "";

        // Try to extract Python code block first (new format)
        const pythonBlockMatch = fullResponseText.match(/```python\s*([\s\S]*?)\s*```/);
        if (pythonBlockMatch) {
            command = pythonBlockMatch[1].trim();
            reasoning = fullResponseText.substring(0, pythonBlockMatch.index).trim();
        } else {
            // Fallback to JSON format (legacy support)
            const jsonBlockMatch = fullResponseText.match(/```json\s*([\s\S]*?)\s*```/);
            if (jsonBlockMatch) {
                command = jsonBlockMatch[1];
                reasoning = fullResponseText.substring(0, jsonBlockMatch.index).trim();
            } else {
                // Try to find Python function call pattern
                const pythonFunctionMatch = fullResponseText.match(/(\w+\s*\([^)]*\))/);
                if (pythonFunctionMatch) {
                    command = pythonFunctionMatch[1];
                    reasoning = fullResponseText.substring(0, pythonFunctionMatch.index).trim();
                } else {
                    // Last resort: try JSON without code blocks
                    const firstBrace = fullResponseText.indexOf('{');
                    const lastBrace = fullResponseText.lastIndexOf('}');
                    if (firstBrace !== -1 && lastBrace !== -1) {
                        command = fullResponseText.substring(firstBrace, lastBrace + 1);
                        reasoning = fullResponseText.substring(0, firstBrace).trim();
                    } else {
                        console.warn("⚠️ No se pudo extraer comando de la respuesta. Respuesta completa:", fullResponseText);
                        command = null;
                        reasoning = fullResponseText;
                    }
                }
            }
        }

        reasoning = reasoning.replace(/^Razonamiento:\s*/i, "");
        lastReasoning = reasoning;

        console.log("Agent Reasoning:", reasoning);
        console.log("Generated command JSON:", command);

        if (!command) {
            console.error("❌ Error: Comando vacío o inválido generado por el agente.");
            historyChanges.push({
                step: currentIteration,
                reasoning: reasoning,
                command: "INVALID_JSON",
                result: "error: failed to parse command json",
                timestamp: new Date().toISOString()
            });
            continue;
        }

        try {
            const commandStartTime = Date.now();
            const executionResult = await interpreter(command, keyId, dispatch);
            console.log("Execution result:", executionResult);

            // Wait for backend feedback on touched element (if applicable)
            if (executionResult.commandId && executionResult.commandType === 'tap') {
                console.log(`⏳ Waiting for touch feedback for command ${executionResult.commandId}...`);
                const feedback = await wsManager.waitForCommandResponse(keyId, executionResult.commandId, 5000);

                if (feedback && feedback.tapped_element) {
                    console.log("👉 Tapped Element Feedback:", feedback.tapped_element);
                    wayComparation.tappedElement = feedback.tapped_element;
                    historyChanges.push({
                        step: currentIteration,
                        type: "interaction_feedback",
                        tapped_element: feedback.tapped_element,
                        timestamp: new Date().toISOString()
                    });
                } else {
                    console.log("⚠️ No touch feedback received or timed out.");
                }
            }

            historyChanges.push({
                step: currentIteration,
                reasoning: reasoning,
                command: command,
                result: "success",
                timestamp: new Date().toISOString()
            });

            await new Promise(resolve => setTimeout(resolve, 500));

            dispatch({ type: `${agentType}/getCurrentUIStep`, payload: { keyId, status: "pending" } });
            try {
                const afterUI = await wsManager.getUI(keyId, dispatch, 10000);
                wayComparation.afterUI = afterUI;
                dispatch({ type: `${agentType}/getCurrentUIStep`, payload: { keyId, status: "completed" } });
                console.log("UI actualizada obtenida después de comando");
            } catch (error) {
                dispatch({ type: `${agentType}/getCurrentUIStep`, payload: { keyId, status: "error" } });
                console.error("Error obteniendo UI actualizada:", error);
            }

            dispatch({ type: `${agentType}/getCurrentFrameStep`, payload: { keyId, status: "pending" } });

            //wait for next frame or await command execution

            const functionName = command.match(/^([a-zA-Z]+)/)[0];
            console.log(functionName); // "await"

            if (functionName === "await") {
                const valueMatch = command.match(/\((\d+)\)/);
                const value = valueMatch ? valueMatch[1] : "2000"; // Default to 2000 if no value
                console.log(`⏳ Awaiting for ${value}ms`);
                dispatch({ type: `${agentType}/setAwaitingActions`, payload: { keyId, awaiting: true } });
                await new Promise(resolve => setTimeout(resolve, parseInt(value)));
                dispatch({ type: `${agentType}/setAwaitingActions`, payload: { keyId, awaiting: false } });
            } else {
                await waitForNextFrame(keyId, commandStartTime);
            }
            //

            currentFrame = await getActualFrame(keyId);
            signedImageUrl = currentFrame?.signedUrl;
            dispatch({ type: `${agentType}/getCurrentFrameStep`, payload: { keyId, status: "completed" } });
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

        // 1. Step Verification (Verifier)
        const stepVerificationInput = {
            role: "user",
            content: [
                {
                    type: "input_text",
                    text: `# Last Command Verification\nCommand: ${command}\nReasoning: ${reasoning}\n\n` +
                        `# Interaction Context (Way Comparison)\n` +
                        `This context contains the UI state before the action, the element that was actually tapped (if detected), and the UI state after the action.\n` +
                        `Use this to verify if the intended element was clicked, especially if the visual change is subtle.\n` +
                        `DATA: ${JSON.stringify(wayComparation)}\n\n` +
                        `# Current UI State\nSee image below.`
                },
                {
                    type: "input_image",
                    image_url: signedImageUrl
                }
            ]
        };

        dispatch({ type: `${agentType}/stepAgentVerifier`, payload: { keyId, completed: false, status: "pending" } });
        const stepStatus = await verifierFn(stepVerificationInput);
        const stepStatusText = stepStatus.output_text;

        let stepDetails = {};
        try {
            const jsonMatch = stepStatusText.match(/```json\s*([\s\S]*?)\s*```/) || stepStatusText.match(/{[\s\S]*}/);
            if (jsonMatch) {
                stepDetails = JSON.parse(jsonMatch[1] || jsonMatch[0]);
                // Add feedback to history
                historyChanges.push({
                    step: currentIteration,
                    type: "verification_feedback",
                    success: stepDetails.success,
                    observation: stepDetails.observation,
                    suggestion: stepDetails.suggestion,
                    timestamp: new Date().toISOString()
                });
            }
        } catch (e) {
            console.error("Error parsing step verifier response:", e);
        }
        dispatch({ type: `${agentType}/stepAgentVerifier`, payload: { keyId, completed: true, status: "completed" } });

        // Guardar datos del Verifier
        await saveProcessData({
            processId,
            agentId: isGemini ? 'agentVerifierGemini' : 'agentVerifier',
            context: JSON.stringify({
                signedImageUrl: signedImageUrl ? `image:${signedImageUrl}` : null,
                command: command,
                reasoning: reasoning
            }),
            input: JSON.stringify(stepVerificationInput),
            output: stepStatusText,
            iteration: currentIteration
        });

        // 2. Global Verification (Auditor)
        const auditorInput = {
            role: "user",
            content: [
                {
                    type: "input_text",
                    text: `# Main Objective\n${fullObjective}\n\n` +
                        `# Action History\n${JSON.stringify(historyChanges)}\n\n` +
                        `# Current UI State\nSee image below.`
                },
                {
                    type: "input_image",
                    image_url: signedImageUrl
                }
            ]
        };

        console.log("Running Auditor...");
        const auditorStatus = await auditorFn(auditorInput);
        const auditorStatusText = auditorStatus.output_text;

        actionCompleted = false;
        try {
            const jsonMatch = auditorStatusText.match(/```json\s*([\s\S]*?)\s*```/) || auditorStatusText.match(/{[\s\S]*}/);
            if (jsonMatch) {
                const auditorDetails = JSON.parse(jsonMatch[1] || jsonMatch[0]);
                actionCompleted = auditorDetails.completed === true;
            } else {
                actionCompleted = auditorStatusText.toLowerCase().includes("true");
            }
        } catch (e) {
            console.error("Error parsing auditor response:", e);
            actionCompleted = auditorStatusText.toLowerCase().includes("true");
        }

        console.log("Auditor Verdict:", actionCompleted);

        // Guardar datos del Auditor
        await saveProcessData({
            processId,
            agentId: isGemini ? 'agentAuditorGemini' : 'agentAuditor',
            context: JSON.stringify({
                signedImageUrl: signedImageUrl ? `image:${signedImageUrl}` : null,
                fullObjective: fullObjective,
                historyChangesLength: historyChanges.length
            }),
            input: JSON.stringify(auditorInput),
            output: auditorStatusText,
            iteration: currentIteration
        });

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

    const commandsHistory = historyChanges.map((change, idx) => {
        if (change.type === "verification_feedback") {
            return `${idx + 1}. [FEEDBACK] ${change.observation} (Suggestion: ${change.suggestion})`;
        }
        return `${idx + 1}. ${change.command} - ${change.result}`;
    }).join('\n');

    const statusEmoji = actionCompleted ? '✅' : '⚠️';
    const statusText = actionCompleted ? 'Completado exitosamente' : 'Proceso finalizado';

    const finalResumeMessage = {
        structure: {
            role: 'user',
            content: `${statusEmoji} ${statusText}\n\n` +
                `📋 Objetivo: ${fullObjective}\n\n` +
                `📊 Iteraciones: ${currentIteration}/${MAX_ITERATIONS}\n\n` +
                `📝 Comandos ejecutados:\n${commandsHistory}`,
            full_process: fullProcessData
        },
        flag: "processResume"
    };

    const currentMessages = store.getState().chat.messages;
    const finalHistory = [...currentMessages, finalResumeMessage];
    dispatch({ type: "chat/setMessages", payload: finalHistory });

    return {
        success: actionCompleted,
        iterations: currentIteration,
        history: historyChanges,
        finalObjective: fullObjective
    };
};

const inputFormatter = async (generalObjective, historyChanges, signedImageUrl, dispatch, metadata = {}, historyUI = [], historyScreenshots = [], saveProcessData = null) => {
    const saveData = saveProcessData || addProcessData;
    const formattedHistory = historyChanges.length === 0
        ? "No previous actions taken yet."
        : historyChanges.map((change, idx) => {
            if (change.type === "verification_feedback") {
                return `[FEEDBACK] Observation: ${change.observation} | Suggestion: ${change.suggestion}`;
            }
            if (change.type === "interaction_feedback") {
                const el = change.tapped_element;
                return `[SYSTEM FEEDBACK] The agent actually tapped: ${el.class} (text: "${el.text}", id: "${el.id}") at bounds [${el.bounds.x}, ${el.bounds.y}]`;
            }
            return `${idx + 1}. [THOUGHT] ${change.reasoning || "No reasoning provided"}\n   [ACTION] Command: ${change.command}\n   [RESULT] ${change.result}`;
        }).join('\n');

    const keyId = metadata.keyId;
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

    let lastUI;
    if (keyId) {
        const state = store.getState();
        const uiState = state.connections.ui?.[keyId];
        if (uiState) {
            console.log('✅ Incluyendo UI hierarchy en mensaje para commandsWriter');
            userContent.push({
                type: "input_text",
                text: `ui: ${JSON.stringify(uiState)}`
            });

            // Smart UI Selection Logic
            if (historyUI.length > 0) {
                console.log("🧠 Ejecutando Smart UI Selector...");
                const selection = await smartUISelector(
                    uiState,
                    historyUI,
                    generalObjective,
                    metadata.lastReasoning || ""
                );

                // Guardar datos del Smart UI Selector (sin processId porque es auxiliar)
                await saveData({
                    processId: `${keyId}-ui-selector-${Date.now()}`,
                    agentId: 'smartUISelector',
                    context: JSON.stringify({
                        currentUIState: 'xml:ui_state',
                        historyUILength: historyUI.length,
                        objective: generalObjective
                    }),
                    input: JSON.stringify({
                        uiState: 'xml:current_ui',
                        historyUI: historyUI.map(h => ({ index: h.index, timestamp: h.timestamp })),
                        lastReasoning: metadata.lastReasoning
                    }),
                    output: JSON.stringify(selection),
                    iteration: metadata.currentStep || 0
                });

                if (selection.relevant_indexes && selection.relevant_indexes.length > 0) {
                    console.log("🎯 UIs relevantes seleccionadas:", selection.relevant_indexes);
                    const relevantUIs = selection.relevant_indexes
                        .map(idx => historyUI.find(h => h.index === idx))
                        .filter(Boolean)
                        .map(h => `[Step ${h.index}] UI State: ${JSON.stringify(h.ui)}`)
                        .join('\n\n');

                    if (relevantUIs) {
                        userContent.push({
                            type: "input_text",
                            text: `# RELEVANT PREVIOUS UI STATES (Context for decision)\n${relevantUIs}\n\nExplanation: ${selection.explanation || "No explanation provided."}`
                        });
                    }
                } else {
                    console.log("🤷‍♂️ Ninguna UI previa relevante detectada.");
                }
            }

            // Smart Screenshot Selection Logic
            if (historyScreenshots.length > 0) {
                console.log("🧠 Ejecutando Smart Screenshot Selector...");
                const selection = await smartScreenshotSelector(
                    signedImageUrl, // Current screenshot URL
                    historyScreenshots,
                    generalObjective,
                    metadata.lastReasoning || ""
                );

                // Guardar datos del Smart Screenshot Selector
                await saveData({
                    processId: `${keyId}-screenshot-selector-${Date.now()}`,
                    agentId: 'smartScreenshotSelector',
                    context: JSON.stringify({
                        historyScreenshotsLength: historyScreenshots.length,
                        objective: generalObjective
                    }),
                    input: JSON.stringify({
                        lastReasoning: metadata.lastReasoning
                    }),
                    output: JSON.stringify(selection),
                    iteration: metadata.currentStep || 0
                });

                if (selection.relevant_indexes && selection.relevant_indexes.length > 0) {
                    console.log("🎯 Screenshots relevantes seleccionadas:", selection.relevant_indexes);

                    userContent.push({
                        type: "input_text",
                        text: `# RELEVANT PREVIOUS SCREENSHOTS (Context for decision)\nExplanation: ${selection.explanation || "No explanation provided."}\nSee images below:`
                    });

                    selection.relevant_indexes.forEach(idx => {
                        const shot = historyScreenshots.find(h => h.index === idx);
                        if (shot) {
                            userContent.push({
                                type: "input_text",
                                text: `[Step ${shot.index}] Screenshot:`
                            });
                            userContent.push({
                                type: "input_image",
                                image_url: shot.url
                            });
                        }
                    });
                } else {
                    console.log("🤷‍♂️ Ninguna captura previa relevante detectada.");
                }
            }

            historyUI = historyUIFormatter(uiState, historyUI);
            historyScreenshots = historyScreenshotFormatter(signedImageUrl, historyScreenshots);
            lastUI = uiState;
        } else {
            console.warn('⚠️ No se encontró UI en el estado para keyId:', keyId);
        }
    }

    const message = { role: "user", content: userContent };
    return { message, historyUI, historyScreenshots, lastUI };
}

const historyScreenshotFormatter = (url, history) => {
    if (!url) return history;
    if (!Array.isArray(history)) return history;

    history.push({
        index: history.length + 1,
        url: url,
        timestamp: Date.now()
    });
    return history;
};

const historyUIFormatter = (lastUI, historyUI) => {
    if (!lastUI) return historyUI;
    if (!Array.isArray(historyUI)) return historyUI;

    // Guardamos objeto estructurado en lugar de string directo
    historyUI.push({
        index: historyUI.length + 1,
        ui: lastUI,
        timestamp: Date.now()
    });
    return historyUI;
}; export default agent;

