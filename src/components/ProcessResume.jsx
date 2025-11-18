import React, { useState } from 'react';
import './styles/ProcessResume.css';

const ProcessResume = ({ content }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const MAX_PREVIEW_LENGTH = 150;
    const shouldTruncate = content.length > MAX_PREVIEW_LENGTH;
    
    const getPreviewText = () => {
        if (!shouldTruncate) return content;
        return content.substring(0, MAX_PREVIEW_LENGTH) + '...';
    };

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="process-resume-container">
            <pre className="process-resume-content">
                {isExpanded ? content : getPreviewText()}
            </pre>
            {shouldTruncate && (
                <button 
                    className="process-resume-toggle" 
                    onClick={toggleExpand}
                >
                    {isExpanded ? '▲ Ver menos' : '▼ Ver más'}
                </button>
            )}
        </div>
    );
};

export default ProcessResume;
