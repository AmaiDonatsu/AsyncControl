import React from 'react';
import './styles/Typing.css';

const TypingIndicator = () => {
    return (
        <div className="chat chat-start">
            <div className="chat-bubble chat-bubble-secondary">
                <div className="flex items-center gap-1">
                    <div className="typing-dot"></div>
                    <div className="typing-dot animation-delay-200"></div>
                    <div className="typing-dot animation-delay-400"></div>
                </div>
            </div>
        </div>
    );
}

export default TypingIndicator;