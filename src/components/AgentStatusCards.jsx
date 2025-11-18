import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setVisibleAgentAction } from '../logic/redux/agentActionProcess';
import './styles/AgentStatusCards.css';

const AgentStatusCards = ({ agentAction }) => {
    const dispatch = useDispatch();
    const { keyId, step } = agentAction;

    useEffect(() => {
        if (!step?.visible) return;

        const timer = setTimeout(() => {
            console.log(`Auto-ocultando card para keyId: ${keyId}`);
            dispatch(setVisibleAgentAction({ keyId, visible: false }));
        }, 5000);

        return () => clearTimeout(timer);
    }, [keyId, step?.visible, dispatch]);

    if (!step || !step.visible) return null;

    const getStepTitle = () => {
        switch (step.step) {
            case 'agentClassifier':
                return 'Clasificación de Solicitud';
            case 'agentSummarizer':
                return 'Resumen del Objetivo';
            case 'agentCommandsGenerator':
                return 'Generación de Comandos';
            case 'agentVerifier':
                return 'Verificación de Completitud';
            case 'getCurrentFrame':
                return 'Obteniendo Frame';
            case 'getCurrentUI':
                return 'Obteniendo UI';
            default:
                return 'Proceso del Agente';
        }
    };

    const getStepContent = () => {
        switch (step.step) {
            case 'agentClassifier':
                return (
                    <div className="step-content">
                        <p><strong>Tipo:</strong> {step.classificationResult || 'N/A'}</p>
                    </div>
                );
            case 'agentSummarizer':
                return (
                    <div className="step-content">
                        <p><strong>Resumen:</strong></p>
                        <p className="summary-text">{step.summary || 'N/A'}</p>
                    </div>
                );
            case 'agentCommandsGenerator':
                return (
                    <div className="step-content">
                        <p><strong>Comando:</strong></p>
                        <code className="command-text">{step.commands || 'N/A'}</code>
                    </div>
                );
            case 'agentVerifier':
                return (
                    <div className="step-content">
                        <p><strong>Completado:</strong> {step.completed ? '✅ Sí' : '❌ No'}</p>
                    </div>
                );
            case 'getCurrentFrame':
            case 'getCurrentUI':
                return (
                    <div className="step-content">
                        <p>Procesando...</p>
                    </div>
                );
            default:
                return <div className="step-content"><p>Procesando acción...</p></div>;
        }
    };

    const getStatusClass = () => {
        switch (step.status) {
            case 'completed':
                return 'status-completed';
            case 'pending':
                return 'status-pending';
            case 'error':
                return 'status-error';
            default:
                return 'status-unknown';
        }
    };

    const getStatusIcon = () => {
        switch (step.status) {
            case 'completed':
                return '✓';
            case 'pending':
                return '⏳';
            case 'error':
                return '✗';
            default:
                return '•';
        }
    };

    return (
        <div className={`agent-status-card ${getStatusClass()}`}>
            <div className="card-header">
                <h3 className="card-title">{getStepTitle()}</h3>
                <span className="status-badge">
                    <span className="status-icon">{getStatusIcon()}</span>
                    <span className="status-text">{step.status || 'unknown'}</span>
                </span>
            </div>
            <div className="card-body">
                {getStepContent()}
            </div>
            <div className="card-footer">
                <span className="device-id">Device: {keyId}</span>
            </div>
        </div>
    );
};

export default AgentStatusCards;