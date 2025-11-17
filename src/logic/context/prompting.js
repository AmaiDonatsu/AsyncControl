import entretenimentPrompts from './entretenimentPrompts.json';
import jsonPrompts from './prompts.json';
import documentation from './commandsSyntax.md?raw'; 

const DEBUG = import.meta.env.VITE_DEBUG === 'true';

const formatTextArray = (textArray) => {
    if (Array.isArray(textArray)) {
        return textArray.join('\n');
    }
    return textArray;
};

const generalPrompts = formatTextArray(jsonPrompts.generalPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.generalPrompts.debug) : '');

export const agentClassifierPrompts = generalPrompts + formatTextArray(jsonPrompts.classifierPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.classifierPrompts.debug) : '');

export const agentSummaryzerPrompts = generalPrompts + formatTextArray(jsonPrompts.summarizerPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.summarizerPrompts.debug) : '');

export const agentVerifierPrompts = generalPrompts + formatTextArray(jsonPrompts.verifierPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.verifierPrompts.debug) : '');

export const agentCommandsGeneratorPrompts = generalPrompts + documentation + formatTextArray(jsonPrompts.commandsGeneratorPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.commandsGeneratorPrompts.debug) : '');

export const agentChatPrompts = generalPrompts + formatTextArray(jsonPrompts.chatPrompts.main) + (DEBUG ? formatTextArray(jsonPrompts.chatPrompts.debug) : '');