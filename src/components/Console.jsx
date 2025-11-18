import React, {useState} from "react";
import Chat from "./Chat/Chat";
import ComboBox from "./resources/ComboBox";
import AgentStatusCards from "./AgentStatusCards";
import ProcessResume from "./ProcessResume";
import agent from "../logic/AgentLogic/agentLogic";
import "./styles/Console.css";

import { useSelector, useDispatch } from "react-redux";

const Console = () => {
    const dispatch = useDispatch();
    const [windowSelected, setWindowSelected] = useState("chat");

    const messages = useSelector((state) => state.chat.messages);
    const isTyping = useSelector((state) => state.chat.typing);
    const windows = [{value: "chat", label: "Chat"}, {value: "logs", label: "Logs"}, {value: "settings", label: "Settings"}];
    const selectedDeviceMonitoring = useSelector((state) => state.chat.devicesMonitoring);
    const agentActions = useSelector((state) => state.agentActionProcess.agentActions || []);
    const environActions = useSelector((state) => state.agentActionProcess.environActions || []);
    
    const handleSendMessage = async (usrMsg) => {
        console.log('Enviando mensaje:', usrMsg);
        agent(usrMsg, messages, selectedDeviceMonitoring, dispatch);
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
        ),
        processResume: ( msg, flags) => (
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-info">
                    <ProcessResume content={msg.structure.content} />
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
            
            {/* Agent Status Cards */}
            <div className="agent-status-container">
                {agentActions.map((action, index) => (
                    <AgentStatusCards key={`agent-${action.keyId}-${index}`} agentAction={action} />
                ))}
                {environActions.map((action, index) => (
                    <AgentStatusCards key={`environ-${action.keyId}-${index}`} agentAction={action} />
                ))}
            </div>
            
            {windowSelected === "chat" && <Chat messages={messages} onSendMessage={handleSendMessage} flags={flags} isTyping={isTyping}/>}
        </div>
    );
};

export default Console;
