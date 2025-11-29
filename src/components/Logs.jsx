import React, { useState, useEffect } from 'react';
import { getProcessDataIds, getProcessDataByProcessId } from '../storage/collectProcessData';
import ReportGenerator from './ReportGenerator';
import './styles/Logs.css';

const Logs = () => {
    const [processIds, setProcessIds] = useState([]);
    const [selectedProcessId, setSelectedProcessId] = useState('');
    const [processData, setProcessData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [expandedItems, setExpandedItems] = useState(new Set());

    useEffect(() => {
        loadProcessIds();
    }, []);

    const loadProcessIds = async () => {
        try {
            const ids = await getProcessDataIds();
            setProcessIds(ids);
        } catch (error) {
            console.error('Error loading process IDs:', error);
        }
    };

    const handleProcessSelect = async (processId) => {
        if (!processId) return;
        
        setSelectedProcessId(processId);
        setLoading(true);
        
        try {
            const data = await getProcessDataByProcessId(processId);
            setProcessData(data);
        } catch (error) {
            console.error('Error loading process data:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (index) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedItems(newExpanded);
    };

    const formatContext = (context) => {
        try {
            const parsed = JSON.parse(context);
            return JSON.stringify(parsed, null, 2);
        } catch {
            return context;
        }
    };

    const truncateText = (text, maxLength = 100) => {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    };

    const getIterationLabel = (iteration) => {
        if (iteration === null || iteration === 0) {
            return '🔵 Pre-Loop';
        }
        return `🔄 Iteration ${iteration}`;
    };

    const formatFullProcessData = () => {
        if (!processData || processData.length === 0) return '';
        
        const summary = {
            processId: selectedProcessId,
            totalSteps: processData.length,
            agentsUsed: [...new Set(processData.map(d => d.agentId))],
            maxIteration: Math.max(...processData.map(d => d.iteration || 0)),
            timestamp: processData[0]?.timestamp,
            steps: processData.map((item, index) => ({
                stepNumber: index + 1,
                iteration: item.iteration,
                agentId: item.agentId,
                timestamp: item.timestamp,
                context: item.context,
                input: item.input,
                output: item.output
            }))
        };
        
        return JSON.stringify(summary, null, 2);
    };

    return (
        <div className="logs-container">
            <div className="logs-header">
                <h2>📊 Process Logs</h2>
                <div className="logs-controls">
                    <select 
                        className="process-selector"
                        value={selectedProcessId} 
                        onChange={(e) => handleProcessSelect(e.target.value)}
                    >
                        <option value="">Select a process...</option>
                        {processIds.map((id) => (
                            <option key={id} value={id}>{id}</option>
                        ))}
                    </select>
                    <button 
                        className="refresh-btn"
                        onClick={loadProcessIds}
                    >
                        🔄 Refresh
                    </button>
                </div>
            </div>

            {loading && (
                <div className="loading-indicator">
                    <span className="loading-spinner"></span>
                    Loading process data...
                </div>
            )}

            {!loading && processData.length > 0 && (
                <div className="process-data-container">
                    <ReportGenerator 
                        dataObject={formatFullProcessData()} 
                        reportId={selectedProcessId}
                    />
                    
                    <div className="process-summary">
                        <h3>Process Summary</h3>
                        <div className="summary-stats">
                            <div className="stat-item">
                                <span className="stat-label">Total Steps:</span>
                                <span className="stat-value">{processData.length}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Agents Used:</span>
                                <span className="stat-value">{new Set(processData.map(d => d.agentId)).size}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Max Iteration:</span>
                                <span className="stat-value">
                                    {Math.max(...processData.map(d => d.iteration || 0))}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="process-timeline">
                        {processData.map((item, index) => (
                            <div key={index} className="timeline-item">
                                <div className="timeline-header" onClick={() => toggleExpand(index)}>
                                    <div className="timeline-info">
                                        <span className="timeline-iteration">
                                            {getIterationLabel(item.iteration)}
                                        </span>
                                        <span className="timeline-agent">🤖 {item.agentId}</span>
                                        <span className="timeline-timestamp">
                                            ⏰ {new Date(item.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <span className="expand-icon">
                                        {expandedItems.has(index) ? '▼' : '▶'}
                                    </span>
                                </div>

                                {expandedItems.has(index) && (
                                    <div className="timeline-details">
                                        <div className="detail-section">
                                            <h4>📝 Context</h4>
                                            <pre className="detail-content">
                                                {formatContext(item.context)}
                                            </pre>
                                        </div>

                                        <div className="detail-section">
                                            <h4>📥 Input</h4>
                                            <pre className="detail-content">
                                                {truncateText(item.input, 500)}
                                            </pre>
                                        </div>

                                        <div className="detail-section">
                                            <h4>📤 Output</h4>
                                            <pre className="detail-content">
                                                {truncateText(item.output, 500)}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!loading && selectedProcessId && processData.length === 0 && (
                <div className="empty-state">
                    <p>No data found for this process.</p>
                </div>
            )}

            {!selectedProcessId && (
                <div className="empty-state">
                    <p>👆 Select a process to view its logs</p>
                </div>
            )}
        </div>
    );
};

export default Logs;