import React, {useState} from "react";
import Chat from "./Chat/Chat";
import Settings from "./Settings";
import Logs from "./Logs";
import ComboBox from "./resources/ComboBox";
import AgentStatusCards from "./AgentStatusCards";
//import HighThinkAlert from "./resources/HighThinkAlert";
import ProcessResume from "./ProcessResume";
import ToolGlobe from "./resources/ToolGlobe";
import ListModal from "./resources/ListModal";
import { useAgent } from "../logic/hooks/useAgent";
import { useTrigger } from "../logic/hooks/tools/useTrigger";
import { getAllSessions, getMessagesBySession, addMessage, clearAllSessions } from "../storage/chats";
import "./styles/Console.css";
import ReactMarkdown from 'react-markdown';
import NetworkLogs from "./NetworkLogs";
import Navbar from "./resources/Navbar";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef } from "react";

const Console = () => {
    const dispatch = useDispatch();
    const { runAgent } = useAgent();
    const { runTrigger } = useTrigger();
    const [windowSelected, setWindowSelected] = useState("chat");
    const [ showNetworkLogs, setShowNetworkLogs ] = useState(false);
    const [showHighThinkAlert, setShowHighThinkAlert] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState('default');
    const [viewSessions, setViewSessions] = useState(false);
    const messages = useSelector((state) => state.chat.messages);
    const isTyping = useSelector((state) => state.chat.typing);
    const savedMessagesCount = useRef(0);
    const windows = [{value: "chat", label: "Chat"}, {value: "logs", label: "Logs"}, {value: "settings", label: "Settings"}];
    
    const agentActions = useSelector((state) => state.agentActionProcess.agentActions || []);
    const environActions = useSelector((state) => state.agentActionProcess.environActions || []);
    const highThinkingSignal = useSelector((state) => state.agentActionProcess.highThinkingSignal);
    
    const handleSendMessage = async (usrMsg, toolPayload) => {
        console.log('Enviando mensaje:', usrMsg);
        
        let currentSession = selectedSession;
        
        if (selectedSession === 'default') {
            currentSession = `session-${Date.now()}`;
            setSelectedSession(currentSession);
            
            setSessions(prev => [...prev, currentSession]);
            
            savedMessagesCount.current = 0;
        }

        if (toolPayload) {
            console.log("Console: Sending message with tool payload:", toolPayload);
            await runTrigger(toolPayload, usrMsg);
            
            return;
        };
        
        await runAgent(usrMsg);
    };

    const handleHighThinkAlertClose = async () => {
        if (showHighThinkAlert) {
            await new Promise(resolve => setTimeout(resolve, 3000)); 
            setShowHighThinkAlert(false);
        };
    };

    const handleSessionSelect = async (index, sessionId) => {
        setSelectedSession(sessionId);
        setViewSessions(false);

        const sessionMessages = await getMessagesBySession(sessionId);
        dispatch({ type: 'chat/setMessages', payload: sessionMessages });
        
        savedMessagesCount.current = sessionMessages.length;
    };

    const handleCloseModal = () => {
        setViewSessions(false);
    };

    const flags = {
        botResponse: ( msg, flags) => (
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-secondary markdown-content">
                    <ReactMarkdown>{msg.structure.content}</ReactMarkdown>
                </div>
            </div>
        ),
        userMessage: ( msg, flags) => (
            <div className="chat chat-end">
                <div className="chat-bubble chat-bubble-primary markdown-content">
                    <ReactMarkdown>{msg.structure.content}</ReactMarkdown>
                </div>
            </div>
        ),
        processResume: ( msg, flags) => (
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-info">
                    <ProcessResume content={msg.structure.content} fullProcessData={msg.structure.full_process} />
                </div>
            </div>
        ),
        tools: (msg) => <ToolGlobe msg={msg} />,
    };

    useEffect(() => {
        setShowHighThinkAlert(true);
        handleHighThinkAlertClose();
    }, [highThinkingSignal]);

    useEffect(() => {
        const fetchSessions = async () => {
            const allSessions = await getAllSessions();
            setSessions(allSessions);
        };
        fetchSessions();
    }, []);

    useEffect(() => {
        if (!messages || messages.length === 0 || selectedSession === 'default') {
            return;
        }
        const newMessages = messages.slice(savedMessagesCount.current);
        
        if (newMessages.length > 0) {
            newMessages.forEach(async (msg) => {
                await addMessage(msg, selectedSession);
            });
            
            savedMessagesCount.current = messages.length;
        }
    }, [messages, selectedSession]);

    return (
        <div className="container">
            <Navbar className="console-navbar">
                <h1>Console</h1>
                
                <button onClick={ () => setViewSessions(!viewSessions) } className="btn btn-frutiger"> conversaciones </button>

                <button onClick={() => setSelectedSession('default') } className="btn btn-frutiger"> nueva conversacion </button>
                <div className="combobox-container">
                    <ComboBox 
                        options={windows} 
                        value={windowSelected} 
                        onChange={setWindowSelected} 
                        placeholder="Select Window"
                    />
                </div>
                <div className="network-logs-toggle">
                    <input 
                        type="checkbox" 
                        id="networkLogsCheck"
                        checked={showNetworkLogs} 
                        onChange={(e) => setShowNetworkLogs(e.target.checked)} 
                        style={{ marginRight: '8px', cursor: 'pointer' }}
                    />
                    <label htmlFor="networkLogsCheck" style={{ cursor: 'pointer', fontSize: '0.9em' }}>Net Logs</label>
                </div>
            </Navbar>
            
            {/* Agent Status Cards */}
            <div className="agent-status-container">
                {agentActions.map((action, index) => (
                    <AgentStatusCards key={`agent-${action.keyId}-${index}`} agentAction={action} />
                ))}
            </div>

            {/*showHighThinkAlert && <HighThinkAlert />/*/}
            
            {viewSessions && (
                <ListModal 
                    items={sessions} 
                    onSelect={handleSessionSelect} 
                    onClose={handleCloseModal}
                    onCleanList={async () => {
                        await clearAllSessions();
                        setSessions([]);
                    }}
                />
            )}
            
            {windowSelected === "chat" && <Chat messages={messages} onSendMessage={handleSendMessage} flags={flags} isTyping={isTyping}/> }
            {windowSelected === "logs" && <Logs />}
            {windowSelected === "settings" && <Settings />}

            {showNetworkLogs && (
                <div className="network-logs-panel">
                    <NetworkLogs onClose={() => setShowNetworkLogs(false)} />
                </div>
            )}
        </div>
    );
};

export default Console;
