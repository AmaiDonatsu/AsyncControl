export const formatMessages = (messages) => {
    if (!Array.isArray(messages)) {
        throw new Error("Invalid messages array");
    }

    const messagesFormated = messages
        .filter((msg, index) => {
            if (!msg.structure || !msg.structure.role) {
                console.warn(`Skipping message at index ${index}: missing structure or role`);
                return false;
            }
            
            if (!msg.structure.content || msg.structure.content === "") {
                console.warn(`Skipping message at index ${index}: empty content`);
                return false;
            }
            
            return true;
        })
        .map((msg) => {
            const message = {
                role: msg.structure.role,
                content: msg.structure.content,
                flag: msg.flag,
                full_process: msg.structure.full_process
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
    let displayContent = message.content;
    if (Array.isArray(message.content)) {
        const textItem = message.content.find(item => item.type === "input_text");
        displayContent = textItem ? textItem.text : "Mensaje con imagen";
    }
    
    const formattedMessage = {
        structure: {
            role: message.role,
            content: displayContent,
            full_process: message.full_process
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
