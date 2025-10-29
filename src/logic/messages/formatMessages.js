export const formatMessages = (messages) => {
    if (!Array.isArray(messages)) {
        throw new Error("Invalid messages array");
    }

    const messagesFormated = messages.map((msg, index) => {
        if (!msg.structure || !msg.structure.role || !msg.structure.content) {
            throw new Error(`Invalid message structure at index ${index}: ${JSON.stringify(msg)}`);
        }
        const message = {
            role: msg.structure.role,
            content: msg.structure.content
        };
        return message;
    });
    return messagesFormated;
};

export const formatMessage = (msg) => {
    console.log("Formatting message:", JSON.stringify(msg));
    return {
        role: msg.structure.role,
        content: msg.structure.content
    };
};

export const messageToGlobalTextStructure = (message, flag) => {
    // Si content es un array (mensaje con imagen), extraer solo el texto para GlobeText
    let displayContent = message.content;
    if (Array.isArray(message.content)) {
        // Buscar el objeto de tipo "input_text" y extraer su texto
        const textItem = message.content.find(item => item.type === "input_text");
        displayContent = textItem ? textItem.text : "Mensaje con imagen";
    }
    
    const formattedMessage = {
        structure: {
            role: message.role,
            content: displayContent // Siempre será string para GlobeText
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
