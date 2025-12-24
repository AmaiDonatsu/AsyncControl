import React, { useState} from 'react';
import GlobeText from './components/GlobeText';
import TypingIndicator from './components/Typing';
import MiniSelector from '../resources/MiniSelector';
import './Chat.css';
import { TOOLS_OPTIONS, TRIGGER } from '../../logic/utils/constants';

const Chat = ( { messages, onSendMessage, flags, isTyping } ) => {
    const [inputValue, setInputValue] = useState("");
    const [toolSelected, setToolSelected] = useState(null);

    const handleSendMessage = () => {
        if (inputValue.trim()) {
            onSendMessage(inputValue);
            setInputValue("");
        }
    };
    const handleToolSelect = (option) => {
        setToolSelected(option);
        console.log("Selected tool:", option);
    };

    console.log("Chat component rendered with messages:", JSON.stringify(messages));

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
                        <span>📨</span> Enviar
                    </button>
                </div>
            </div>

        </div>
    );
};

export default Chat;