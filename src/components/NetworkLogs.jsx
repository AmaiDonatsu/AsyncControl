import React, { useState } from "react";
import { useSelector } from "react-redux";
import { successOrFailure } from "../logic/utils/responsesProcess";
import "./styles/NetworkLogs.css";

const NetworkLogs = ({ onClose }) => {
    const [filters, setFilters] = useState({});
    const [showFilters, setShowFilters] = useState(false);
    const objectsKeys = ["logId", "method", "description", "keyId", "payload", "response", "status", "timestamp", "type"];
    const networkLogs = useSelector((state) => state.network.logs);

    const handleFilterChange = (key, value) => {
        setFilters(prev => {
            const newFilters = { ...prev };
            if (value.trim() === "") {
                delete newFilters[key];
            } else {
                newFilters[key] = value;
            }
            return newFilters;
        });
    };

    const filteredLogs = networkLogs.filter(log => {
        return Object.entries(filters).every(([key, value]) => {
            if (!value) return true;
            const logValue = String(log[key] || "").toLowerCase();
            const filterValue = value.toLowerCase();
            return logValue.includes(filterValue);
        });
    });

    const Log = ({ log }) => {
        const statusClass = successOrFailure(log.status);
        
        return (
            <div className="log-card">
                <div className="log-header">
                    <span className="log-method">{log.method}</span>
                    <span className="log-type">{log.type}</span>
                    <span className={`log-status ${statusClass}`}>{log.status}</span>
                    <span className="log-timestamp">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <div className="log-details-grid">
                    <div><strong>ID:</strong> {log.logId}</div>
                    <div><strong>Key ID:</strong> {log.keyId}</div>
                </div>
                <p className="log-description"><strong>Description:</strong> {log.description}</p>
                
                <div className="log-details-section">
                    <details style={{ marginBottom: "5px" }}>
                        <summary className="log-summary">Payload</summary>
                        <pre className="log-pre">
                            {typeof log.payload === 'object' ? JSON.stringify(log.payload, null, 2) : log.payload}
                        </pre>
                    </details>
                    <details>
                        <summary className="log-summary">Response</summary>
                        <pre className="log-pre">
                            {typeof log.response === 'object' ? JSON.stringify(log.response, null, 2) : log.response}
                        </pre>
                    </details>
                </div>
            </div>
        );
    };

    return(
        <div className="network-logs-container">
            <div className="network-logs-header-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h2 className="network-logs-title">Network Logs</h2>
                    <button 
                        className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        Filters {showFilters ? '▲' : '▼'}
                    </button>
                </div>
                {onClose && (
                    <button onClick={onClose} className="close-logs-btn" title="Close">
                        ✕
                    </button>
                )}
            </div>

            {showFilters && (
            <div className="filters-container">
                <h3 className="filters-header">Filters</h3>
                <div className="filters-grid">
                    {objectsKeys.map(key => (
                        <div key={key} className="filter-group">
                            <label className="filter-label">{key}</label>
                            <input 
                                type="text" 
                                className="filter-input"
                                placeholder={`Filter ${key}...`} 
                                value={filters[key] || ""}
                                onChange={(e) => handleFilterChange(key, e.target.value)}
                            />
                        </div>
                    ))}
                </div>
                {Object.keys(filters).length > 0 && (
                    <button 
                        onClick={() => setFilters({})} 
                        className="clear-filters-btn"
                    >
                        Clear Filters
                    </button>
                )}
            </div>
            )}

            <div>
                { filteredLogs && Array.isArray(filteredLogs) && filteredLogs.length > 0 ? 
                <div>{filteredLogs.map((log, index) => <Log key={log.logId || index} log={log} />)}</div> 
                    : 
                <div className="no-logs-message"> 
                    No network logs match the current filters. 
                </div> }
            </div>
        </div>
    )
};

export default NetworkLogs;
