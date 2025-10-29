import React, {useState} from "react";
import Chat from "./Chat/Chat";
import ComboBox from "./resources/ComboBox";
import onSendMessage from "../logic/messages/sendMessageAndGetResponseProcess";
import "./styles/Console.css";
import { getActualFrame } from "../logic/messages/sendMessageAndGetResponseProcess";

import { useSelector, useDispatch } from "react-redux";

const Console = () => {
    const dispatch = useDispatch();
    const [windowSelected, setWindowSelected] = useState("chat");
    const messages = useSelector((state) => state.chat.messages);
    const isTyping = useSelector((state) => state.chat.typing);
    const windows = [{value: "chat", label: "Chat"}, {value: "logs", label: "Logs"}, {value: "settings", label: "Settings"}];
    const selectedDeviceMonitoring = useSelector((state) => state.chat.devicesMonitoring);

    const getDeviceMonitoring = useSelector((state) => state.chat.devicesMonitoring);
    
    const handleSendMessage = async (usrMsg) => {
        await onSendMessage(usrMsg, messages, selectedDeviceMonitoring, dispatch);
    }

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
            {windowSelected === "chat" && <Chat messages={messages} onSendMessage={handleSendMessage} flags={flags} isTyping={isTyping}/>}
        </div>
    );
};

export default Console;
