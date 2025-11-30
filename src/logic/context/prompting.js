import entretenimentPrompts from './entretenimentPrompts.json';
import jsonPrompts from './prompts.json';
import documentation from './commandsSyntax.md?raw'; 

const DEBUG = import.meta.env.VITE_DEBUG === 'true';
const TONE = import.meta.env.VITE_ENABLE_TONES || 3;

const conversationTones = [
    "amigable y profesional",
    "formal y conciso",
    "informal y casual",
    "entusiasta y divertido",
]

const formatTextArray = (textArray) => {
    if (Array.isArray(textArray)) {
        return textArray.join('\n');
    }
    return textArray;
};

const generalPrompts = formatTextArray(jsonPrompts.generalPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.generalPrompts.debug) : '') + `\nTono de conversación: ${conversationTones[TONE]}\n`;

export const agentClassifierPrompts = "identification: Classifier\n" + generalPrompts + formatTextArray(jsonPrompts.classifierPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.classifierPrompts.debug) : '');

export const agentSummaryzerPrompts = "identification: summarizer\n" + generalPrompts + formatTextArray(jsonPrompts.summarizerPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.summarizerPrompts.debug) : '');

export const agentChatSummarizerPrompts = "identification: chat summarizer\n" +  generalPrompts + formatTextArray(jsonPrompts.chatSummarizerPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.chatSummarizerPrompts.debug) : '');

export const agentSmartUISelectorPrompts = "identification: Smart UI Selector\n" +  generalPrompts + formatTextArray(jsonPrompts.smartUISelectorPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.smartUISelectorPrompts.debug) : '');

export const agentSmartScreenshotSelectorPrompts = "identification: Smart Screenshot Selector\n" +  generalPrompts + formatTextArray(jsonPrompts.smartScreenshotSelectorPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.smartScreenshotSelectorPrompts.debug) : '');

export const agentVerifierPrompts = "identification: verifier\n" + generalPrompts + formatTextArray(jsonPrompts.verifierPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.verifierPrompts.debug) : '');

export const agentAuditorPrompts = "identification: auditor\n" + generalPrompts + formatTextArray(jsonPrompts.auditorPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.auditorPrompts.debug) : '');

export const agentCommandsGeneratorPrompts = "identification: commands generator\n" + generalPrompts + documentation + formatTextArray(jsonPrompts.commandsGeneratorPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.commandsGeneratorPrompts.debug) : '');
export const agentChatPrompts = "identification: chat\n" + generalPrompts + formatTextArray(jsonPrompts.chatPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.chatPrompts.debug) : '');

export const dataAnalistPrompts = "identification: Data Analyst\n" + generalPrompts + formatTextArray(jsonPrompts.dataAnalyst.main) + "contexto de syntaxis de comandos  disponible:\n" + documentation;

import maestroDocumentation from './MaestroSyntax.md?raw';
export const yamlTranslatorPrompts = "identification: YAML Translator\n" + generalPrompts + formatTextArray(jsonPrompts.yamltranslator.main) + "contexto de syntaxis de comandos  disponible:\n" + maestroDocumentation;