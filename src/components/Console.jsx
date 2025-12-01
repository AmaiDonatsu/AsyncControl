import React, {useState} from "react";
import Chat from "./Chat/Chat";
import Settings from "./Settings";
import Logs from "./Logs";
import ComboBox from "./resources/ComboBox";
import AgentStatusCards from "./AgentStatusCards";
import HighThinkAlert from "./resources/HighThinkAlert";
import ProcessResume from "./ProcessResume";
import ListModal from "./resources/ListModal";
import { useAgent } from "../logic/hooks/useAgent";
import { getAllSessions, getMessagesBySession, addMessage, clearAllSessions } from "../storage/chats";
import "./styles/Console.css";
import ReactMarkdown from 'react-markdown';
import NetworkLogs from "./NetworkLogs";

import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef } from "react";

const Console = () => {
    const dispatch = useDispatch();
    const { runAgent } = useAgent();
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
    
    const handleSendMessage = async (usrMsg) => {
        console.log('Enviando mensaje:', usrMsg);
        
        let currentSession = selectedSession;
        
        if (selectedSession === 'default') {
            currentSession = `session-${Date.now()}`;
            setSelectedSession(currentSession);
            
            setSessions(prev => [...prev, currentSession]);
            
            savedMessagesCount.current = 0;
        }
        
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
        )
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
            <div className="horizontal-container">
                <h1>Console</h1>
                
                <div onClick={ () => setViewSessions(!viewSessions) } style={{ cursor: 'pointer' }}> conversaciones </div>
                <div onClick={() => setSelectedSession('default') } style={{ cursor: 'pointer' }}> nueva conversacion </div>
                <div className="combobox-container">
                    <ComboBox 
                        options={windows} 
                        value={windowSelected} 
                        onChange={setWindowSelected} 
                        placeholder="Select Window"
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginLeft: '15px', color: 'var(--text-primary, #fff)' }}>
                    <input 
                        type="checkbox" 
                        id="networkLogsCheck"
                        checked={showNetworkLogs} 
                        onChange={(e) => setShowNetworkLogs(e.target.checked)} 
                        style={{ marginRight: '8px', cursor: 'pointer' }}
                    />
                    <label htmlFor="networkLogsCheck" style={{ cursor: 'pointer', fontSize: '0.9em' }}>Net Logs</label>
                </div>
            </div>
            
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
                <div style={{
                    position: 'absolute',
                    top: '70px',
                    right: 0,
                    bottom: 0,
                    width: '35%',
                    minWidth: '320px',
                    maxWidth: '500px',
                    background: 'rgba(255, 255, 255, 0.6)',
                    borderLeft: '1px solid rgba(255, 255, 255, 0.8)',
                    zIndex: 2000,
                    overflowY: 'hidden',
                    boxShadow: '-5px 0 32px rgba(0, 0, 0, 0.1)',
                    backdropFilter: 'blur(20px)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <div style={{ 
                        padding: '10px', 
                        display: 'flex', 
                        justifyContent: 'flex-end', 
                        background: 'rgba(255,255,255,0.3)', 
                        borderBottom: '1px solid rgba(255,255,255,0.5)'
                    }}>
                        <button 
                            onClick={() => setShowNetworkLogs(false)}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                fontSize: '1.2em',
                                padding: '5px',
                                transition: 'color 0.2s'
                            }}
                            title="Close Logs"
                            onMouseEnter={(e) => e.target.style.color = 'var(--error)'}
                            onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
                        >
                            ✕
                        </button>
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                        <NetworkLogs />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Console;
