import React, {useState} from "react";
import Chat from "./Chat/Chat";
import ComboBox from "./resources/ComboBox";
import { formatMessages, messageToGlobalTextStructure } from "../logic/messages/formatMessages";
import { getResponse } from "../logic/api/aiRequest";
import "./styles/Console.css";

import { useSelector, useDispatch } from "react-redux";

const Console = () => {
    const dispatch = useDispatch();
    const [windowSelected, setWindowSelected] = useState("chat");
    const messages = useSelector((state) => state.chat.messages);
    const windows = [{value: "chat", label: "Chat"}, {value: "logs", label: "Logs"}, {value: "settings", label: "Settings"}];
    const messagesExample = [
        {
            structure: {
                content: "Hello! How can I assist you today?",
                role: "assistant"
            },
            flag: "botResponse"
        }
    ];
    const onSendMessage = async (msg) => {
        console.log("Mensaje enviado:", msg);
        const userMsg = {
            role: "user",
            content: msg
        };

        const history = [...formatMessages(messages), userMsg];
        console.log("Historial de mensajes para AI:", history);
        try {
            const aiResponse = await getResponse(history);
            console.log("Respuesta de la AI:", JSON.stringify(aiResponse));
            const aiContent = aiResponse.choices[0].message.content;
            
            const botMsg = {
                role: "assistant",
                content: aiContent
            };

            history.push(botMsg);

            const messagesWithStructure = history.map((message) => {
                const flag = message.role === "assistant" ? "botResponse" : "userMessage";
                return messageToGlobalTextStructure(message, flag);
            });

            dispatch({ type: "chat/setMessages", payload: messagesWithStructure });
        } catch (error) {
            console.error("Error al obtener la respuesta de la AI:", error);
        }
        
    };

    const flags = {
        botResponse: ( msg, flags) => (
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-secondary">
                    {msg.structure.content}
                </div>
            </div>
        ),
        userMessage: ( msg, flags) => (
            <div className="chat chat-end">
                <div className="chat-bubble chat-bubble-primary">
                    {msg.structure.content}
                </div>
            </div>
        )
    };

    return (
        <div className="container">
            <div className="horizontal-container">
                <h1>Console</h1>
                <div className="combobox-container">   
                    <ComboBox 
                        options={windows} 
                        value={windowSelected} 
                        onChange={setWindowSelected} 
                        placeholder="Select Window"
                    />
                </div>
                
            </div>
            {windowSelected === "chat" && <Chat messages={messages} onSendMessage={onSendMessage} flags={flags} isTyping={true}/>}
        </div>
    );
};

export default Console;
