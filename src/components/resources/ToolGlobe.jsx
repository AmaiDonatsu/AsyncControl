import React from 'react';
import { useSelector } from 'react-redux';
import './styles/ToolGlobe.css';

const ToolGlobe = ({ msg }) => {
    const toolWorking = useSelector((state) => state.tools.toolWorking);
    const toolId = msg?.structure?.id;
    const currentTool = toolWorking.find(t => t.id === toolId);

    if (!currentTool) {
        return (
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-ghost opacity-50">
                    Iniciando herramienta...
                </div>
            </div>
        );
    }

    const renderStatusIcon = (state) => {
        switch (state) {
            case 'to-do':
                return <span className="status-dot status-todo"></span>;
            case 'in-progress':
                return <span className="loading loading-spinner loading-xs"></span>;
            case 'done':
                return <span className="status-check">✓</span>;
            default:
                return null;
        }
    };

    const getStatusClass = (state) => {
        switch (state) {
            case 'done': return 'badge-success';
            case 'in-progress': return 'badge-warning';
            case 'to-do': return 'badge-info';
            default: return 'badge-ghost';
        }
    };

    return (
        <div className="chat chat-start">
            <div className="chat-bubble chat-bubble-accent tool-globe-bubble">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            {renderStatusIcon(currentTool.toolState)}
                            <span className="font-bold text-xs">🛠️ {currentTool.tool.toUpperCase()}</span>
                        </div>
                        <span className={`badge badge-xs ${getStatusClass(currentTool.toolState)}`}>
                            {currentTool.toolState}
                        </span>
                    </div>
                    <div className="text-[10px] opacity-70">
                        ID: {currentTool.id}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ToolGlobe;