import { formatMessages, messageToGlobalTextStructure } from "./formatMessages";
import { getResponse } from "../api/aiRequest";

const onSendMessage = async (usrMsg, messages, dispatch) => {
    console.log("Sending message on send:", JSON.stringify(usrMsg));
    console.log("Current messages:", JSON.stringify(messages));
    const userMessage = {
        role: "user",
        content: usrMsg
    };
    let history = [...formatMessages(messages), userMessage];
    dispatch({ type: "chat/setMessages", payload: history.map((message) => 
        messageToGlobalTextStructure(message, message.role === "assistant" ? "botResponse" : "userMessage"))
     });
     
    dispatch({ type: "chat/setTyping", payload: true });

    try {
        const aiResponse = await getResponse(history);
        const aiContent = aiResponse.output_text;
        const botMsg = {
            role: "assistant",
            content: aiContent
        };
        history = [...history, botMsg];
        const messagesWithStructure = history.map((message) => {
            const flag = message.role === "assistant" ? "botResponse" : "userMessage";
            return messageToGlobalTextStructure(message, flag);
        });

        dispatch({ type: "chat/setMessages", payload: messagesWithStructure });
        dispatch({ type: "chat/setTyping", payload: false });

    } catch (error) {
        dispatch({ type: "chat/setTyping", payload: false });
        console.log("history at error time:", JSON.stringify(history));
        console.error("Error al obtener la respuesta:", error);
    }
};

export default onSendMessage;