import React, { useState} from 'react';
import { useDispatch } from 'react-redux';
import GlobeText from './components/globeText';
import TypingIndicator from './components/Typing';
import './Chat.css';

const Chat = ( { messages, onSendMessage, flags, isTyping } ) => {
    const dispatch = useDispatch();
    const [inputValue, setInputValue] = useState("");

    const handleSendMessage = () => {
        if (inputValue.trim()) {
            onSendMessage(inputValue);
            setInputValue("");
        }
    };

    console.log("Chat component rendered with messages:", JSON.stringify(messages));

    return (
        <div className="chat-wrapper">
            <h1>Chat Component</h1>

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
                    <button className="send-button" onClick={handleSendMessage}>
                        <span>📨</span> Enviar
                    </button>
                </div>
            </div>

        </div>
    );
};

export default Chat;