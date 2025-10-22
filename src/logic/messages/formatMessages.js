export const formatMessages = (messages) => {
    return messages.map((msg, index) => ({
        role: msg.structure.role,
        content: msg.structure.content
    }));
};
export const formatMessage = (msg) => {
    return {
        role: msg.structure.role,
        content: msg.structure.content
    };
};

export const messageToGlobalTextStructure = (message, flag) => {
    const formattedMessage = {
        structure: {
            role: message.role,
            content: message.content
        },
        flag
    };
    return formattedMessage;
};

export const userMessageForAI = (content) => {
    return {
        role: 'user',
        content
    };
};

export const aiContentToMessage = (content) => {
    return {
        role: 'assistant',
        content
    };
};
