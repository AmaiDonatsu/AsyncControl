import React from "react";
import ReactMarkdown from 'react-markdown';
import "./styles/MarkDownViewer.css";

const MarkDownViewer = ({ content }) => {
    return (
        <div className="markdown-viewer markdown-content">
            {content && content.output_text ? <ReactMarkdown>{content.output_text}</ReactMarkdown> : <p>No content available.</p>}
        </div>
    );
};

export default MarkDownViewer;