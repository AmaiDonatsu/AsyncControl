import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import wsManager from '../logic/api/webSocketManager';
import StreamViewer from './StreamViewer/StreamViewer.jsx';
import { getActualFrame } from '../logic/messages/sendMessageAndGetResponseProcess.js';

import "./styles/Monitor.css";
const WS_BACKEND_URL = import.meta.env.VITE_API_WS_BACKEND_URL || "ws://127.0.0.1:8000/ws";
const VITE_DEBUG = import.meta.env.VITE_DEBUG === 'true';

const Monitor = ({ keys, onSelect }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [keySelected, setKeySelected] = useState(null);
    const [authToken, setAuthToken] = useState(null);
    const dispatch = useDispatch();
    const { user } = useAuth();
    const activeConnections = useSelector(state => state.connections.activeConnections || []);
    const loadingConnections = useSelector(state => state.connections.loadingConnections || []);
    //const commandsInProgress = useSelector(state => state.controlDevice.commandsInProgress || []);
    const newCommandsTray = useSelector(state => state.controlDevice.newCommandsTray || []);

    useEffect(() => {
        const fetchToken = async () => {
            if (user) {
                try {
                    const token = await user.getIdToken();
                    setAuthToken(token);
                    console.log('Auth token obtenido:', token);
                } catch (error) {
                    console.error('Error obteniendo el token:', error);
                }
            }
        };
        fetchToken();
    }, [user]);

    useEffect(() => {
        for (const commandItem of newCommandsTray) {
            const { keyId, command, id } = commandItem;
            dispatch({type: "controlDevice/commandSent", payload: commandItem});
            console.log('Sending command from tray:', JSON.stringify(commandItem));
            wsManager.send(keyId, command, id, dispatch);
        }
        
    }, [newCommandsTray]);

    const filteredKeys = keys.filter(key =>
        key.device.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (key, index) => {
        onSelect(key, index);
        setKeySelected(key);

        dispatch({type: "connections/select", payload: key.id});
        dispatch({type: "chat/setDevicesMonitoring", payload: key.id});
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

    const handleConnect = async (key) => {
        const keyId = key.id;
        const keyDevice = key.device;
        const keySecretKey = key.secretKey;
        
        dispatch({type: "connections/setLoading", payload: keyId});
        
        try {
            const token = authToken || (user ? await user.getIdToken() : null);
            
            if (!token) {
                console.error('No hay token de autenticación disponible');
                dispatch({type: "connections/error", payload: {keyId, error: "No token"}});
                return;
            }

            const wsUrl = `${WS_BACKEND_URL}/view?device=${encodeURIComponent(keyDevice)}&secretKey=${encodeURIComponent(keySecretKey)}&token=${encodeURIComponent(token)}`;
            
            wsManager.connect(keyId, wsUrl, dispatch);
            
            } catch (error) {
            console.error('Error al conectar:', error);
            dispatch({type: "connections/error", payload: {keyId, error: error.message}});
        }
    };

    const handleDisconnect = (keyId) => {
        dispatch({type: "connections/disconnect", payload: keyId});
        wsManager.disconnect(keyId);
    };

    const handleUploadFrame = async (keyId) => {
        try {
            const response = await getActualFrame(keyId);
            console.log('Respuesta de upload frame:', response);
        } catch (error) {
            console.error('Error al subir el frame:', error);
        }
    }

    const handlegetUITest = async (keyId) => {
        try {
            const uiData = await wsManager.getUI(keyId, dispatch, 10000);
            console.log('Datos UI recibidos:', uiData);
        } catch (error) {
            console.error('Error al obtener datos UI:', error);
        }
    };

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
                    <StreamViewer keyId={keySelected.id} />
                    <div>
                        <div className="disconnect-button" onClick={() => handleDisconnect(keySelected.id)}>Disconnect</div>
                        {VITE_DEBUG && (
                            <div className="debug-info">
                                <h4 onClick={() => handleUploadFrame(keySelected.id)}>Upload Frame</h4>
                            </div>
                        )}
                    </div>
                    </>
                    
                ) : keyIsConnectedLoading(keySelected) ? (
                    <span className="loading-indicator">Connecting...</span>
                ) : (
                    <>
                    <span className="disconnected-indicator">Disconnected</span>
                    <div className="connect-button" onClick={() => handleConnect(keySelected)}>Connect</div>
                    </>
                )}
                {VITE_DEBUG && keyIsConnected(keySelected) && (
                    <div className="debug-info">
                        <h4 onClick={() => handlegetUITest(keySelected.id)}>Get UI Test</h4>
                    </div>
                )}
            </div>
            )}

        </div>
    );
};

export default Monitor;
