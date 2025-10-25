import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import "./styles/Monitor.css";
const Monitor = ({ keys, onSelect }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [keySelected, setKeySelected] = useState(null);
    const dispatch = useDispatch();
    const activeConnections = useSelector(state => state.connections.activeConnections || []);
    const loadingConnections = useSelector(state => state.connections.loadingConnections || []);

    const filteredKeys = keys.filter(key =>
        key.device.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (key, index) => {
        onSelect(key, index);
        setKeySelected(key);
    };

    const keyIsConnected = (key) => {
        return activeConnections.some(conn => conn === key.id);
    };

    //
    const keyIsConnectedLoading = (key) => {
        try {
            console.log('Loading Connections:', JSON.stringify(loadingConnections));
            return loadingConnections.some(conn => conn === key.id);
        } catch (error) {
            console.log('Loading Connections (fallback):', JSON.stringify(loadingConnections));
            console.error('Error checking loading connections:', error);
            return false;
        }
        
    };  

    const handleConnect = async (keyId) => {
        dispatch({type: "connections/setLoading", payload: keyId});
        // Simulate async connection process
        await new Promise(resolve => setTimeout(resolve, 1000));
        dispatch({type: "connections/connect", payload: keyId});
    };

    const handleDisconnect = (keyId) => {
        dispatch({type: "connections/disconnect", payload: keyId});
    }

    return (
        <div className="monitor-container">
            <h2>Monitor Component</h2>

            <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />

            <ul className="monitor-list">
                {filteredKeys && Array.isArray(filteredKeys) && filteredKeys.length > 0 ? filteredKeys.map((key, index) => (
                    <li key={index} className="monitor-item" onClick={() => handleSelect(key, index)}>{key.device}</li>
                )) : <li className="monitor-item">No reserved keys found.</li>}
            </ul>
            
            
            {keySelected && (<div className="selected-key-info">
                <h3>Selected Key Info:</h3>
                <pre>{JSON.stringify(keySelected, null, 2)}</pre>
                {keyIsConnected(keySelected) ? (
                    <>
                    <span className="connected-indicator">Connected</span>
                    <div className="disconnect-button" onClick={() => handleDisconnect(keySelected.id)}>Disconnect</div>
                    </>
                    
                    
                ) : keyIsConnectedLoading(keySelected) ? (
                    <span className="loading-indicator">Connecting...</span>
                ) : (
                    <>
                    <span className="disconnected-indicator">Disconnected</span>
                    <div className="connect-button" onClick={() => handleConnect(keySelected.id)}>Connect</div>
                    </>
                )}
            </div>
            )}

        </div>
    );
};

export default Monitor;
