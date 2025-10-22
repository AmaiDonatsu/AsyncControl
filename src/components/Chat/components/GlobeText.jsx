import './styles/GlobeText.css';

const GlobeText = ( { msg, flags } ) => {
    const handleFlags = (msg, flags) => {
        const internStructure = msg.structure || {};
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
            {handleFlags(msg, flags) || msg.structure?.content || 'No content'}
        </div>
    );
};

export default GlobeText;