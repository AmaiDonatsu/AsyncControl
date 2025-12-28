import React, { useState} from 'react';
//icons
import sendIcon from '../../assets/icons/send.png';
import eyeIcon from '../../assets/icons/eye-ball.png';
// icons end
import GlobeText from './components/GlobeText';
import TypingIndicator from './components/Typing';
import MiniSelector from '../resources/MiniSelector';
import { useSelector, useDispatch } from 'react-redux';
import './Chat.css';
import { TOOLS_OPTIONS, TRIGGER } from '../../logic/utils/constants';

const Chat = ( { messages, onSendMessage, flags, isTyping } ) => {
    const [inputValue, setInputValue] = useState("");
    const [toolSelected, setToolSelected] = useState(null);
    const connectionWatching = useSelector(state => state.connections.keyCurrentWatching);
    const tools = useSelector(state => state.tools.activeTools);
    const dispatch = useDispatch();

    const handleSendMessage = () => {

        let toolPayload = null;
        if (toolSelected && toolSelected.keyId === connectionWatching && tools.some(t => t.tool === toolSelected.tool && t.keyId === toolSelected.keyId)) {
            console.log("Tool already selected for this connection:", toolSelected);
            dispatch({ type: 'tools/removeTool', payload: toolSelected });
            setToolSelected(null);
            toolPayload = toolSelected;
            //return; // Prevent sending message if tool is already selected for the current connection
        };

        if (inputValue.trim()) {
            onSendMessage(inputValue, toolPayload);
            setInputValue("");
        }
    };
    const handleToolSelect = (option) => {
        const toolPayload = {
            tool: option,
            keyId: connectionWatching,
        }
        setToolSelected(toolPayload);
        dispatch({ type: 'tools/addTool', payload: toolPayload });
        console.log("Selected tool:", option);
    };

    console.log("Chat component rendered with messages:", JSON.stringify(messages));

    const SendIconDinamic = () => {
        return (
            <img src={
                toolSelected && toolSelected.keyId === connectionWatching && tools.some(t => t.tool === toolSelected.tool && t.keyId === toolSelected.keyId)
                ? toolSelected.tool === TRIGGER ? eyeIcon : sendIcon 
                :
                sendIcon
                
            } alt="Send" />
        )
    }

    return (
        <div className="chat-wrapper">
            <div className='chat-container'>
                <ul className='messages-list'>
                    {messages.map((item, index) => (
                        <li key={index}>
                            <GlobeText msg={item} flags={flags} />
                        </li>
                    ))}
                    {isTyping && (
                        <li>
                            <TypingIndicator />
                        </li>
                    )}
                </ul>
                <div className="divider"></div>
                <div className="input-container">
                    <input 
                        type="text" 
                        placeholder="Escribe tu mensaje..." 
                        className="message-input" 
                        value={inputValue} 
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                                handleSendMessage();
                            }
                        }}
                    />
                    <MiniSelector
                        options={[
                            ...TOOLS_OPTIONS
                        ]}
                        orientation="down"
                        icon="tool-box"
                        onSelect={(option) => handleToolSelect(option.value)}
                    />
                    <button className="send-button" onClick={handleSendMessage}>
                        
                        <SendIconDinamic />
                    </button>
                </div>
            </div>

        </div>
    );
};

export default Chat;