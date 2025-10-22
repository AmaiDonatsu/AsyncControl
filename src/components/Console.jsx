import Chat from "./Chat/Chat";
import React, {useState} from "react";
const Console = () => {
    const [windowSelected, setWindowSelected] = useState("chat");
    const messagesExample = [
        {
            structure: {
                content: "Hello! How can I assist you today?",
                role: "assistant"
            },
            flag: "botResponse"
        }
    ];
    const onSendMessage = (msg) => {
        console.log("Mensaje enviado:", msg);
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
        <div>
            {windowSelected === "chat" && <Chat messages={messagesExample} onSendMessage={onSendMessage} flags={flags} isTyping={true}/>}
        </div>
    );
};

export default Console;
