export const ID_PREFIX = 'id-';
export const HASH_LENGTH = 32;

export const TRIGGER = "trigger";
export const TOOLS_OPTIONS = [
    { label: "trigger", value: TRIGGER },
];

// Redux Action Types
export const AGENT_ACTION_TYPES = {
    STEP_AGENT_CLASSIFIER: "agentActionProcess/stepAgentClassifier",
    STEP_AGENT_SUMMARIZER: "agentActionProcess/stepAgentSummarizer",
    STEP_AGENT_CHAT_SUMMARIZER: "agentActionProcess/stepAgentChatSummarizer",
    STEP_AGENT_COMMANDS_GENERATOR: "agentActionProcess/stepAgentCommandsGenerator",
    STEP_AGENT_VERIFIER: "agentActionProcess/stepAgentVerifier",
    SET_VISIBLE_AGENT_ACTION: "agentActionProcess/setVisibleAgentAction",
    GET_CURRENT_FRAME_STEP: "agentActionProcess/getCurrentFrameStep",
    GET_CURRENT_UI_STEP: "agentActionProcess/getCurrentUIStep",
    ALERT_HIGH_THINKING: "agentActionProcess/alertHighThinking",
    SET_AWAITING_ACTIONS: "agentActionProcess/setAwaitingActions",
};

export const CHAT_ACTION_TYPES = {
    SET_MESSAGES: "chat/setMessages",
};
