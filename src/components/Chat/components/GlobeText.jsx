import './styles/GlobeText.css';
import ReactMarkdown from 'react-markdown';

const GlobeText = ( { msg, flags } ) => {
    const handleFlags = (msg, flags) => {
        const msgFlag = msg.flag || 'info';
        if (flags && flags[msgFlag]) {
            const flagInfo = flags[msgFlag];
            return flagInfo(msg, flags);
        };
    };

    const msgFlag = msg?.flag || 'info';
    const messageClass = `globe-text ${msgFlag}`;

    return (
        <div className={messageClass}>
            {handleFlags(msg, flags) || (
                <div className="markdown-content">
                    <ReactMarkdown>{msg.structure?.content || 'No content'}</ReactMarkdown>
                </div>
            )}
        </div>
    );
};

export default GlobeText;