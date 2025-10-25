import React from 'react';
import { useSelector } from 'react-redux';

const StreamViewer = ({ keyId }) => {
    const frame = useSelector(state => state.connections.frames?.[keyId]);
    const frameStatus = useSelector(state => state.connections.frameStatus?.[keyId]);
    const message = useSelector(state => state.connections.messages?.[keyId]);
    const isConnected = useSelector(state => 
        state.connections.activeConnections?.includes(keyId)
    );
    
    return (
        <div className="stream-viewer">
            <h3>Live Stream</h3>
            
            {!isConnected && (
                <p style={{color: 'orange'}}>⚠️ Conexión perdida</p>
            )}
            
            {isConnected && !frame && (
                <div style={{padding: '20px', background: '#f0f0f0', borderRadius: '8px'}}>
                    <p>✅ Conectado al servidor</p>
                    <p>⏳ Esperando que el dispositivo envíe frames...</p>
                    <p style={{fontSize: '0.9em', color: '#666'}}>
                        Asegúrate de que tu dispositivo móvil esté conectado al endpoint <code>/ws/stream</code>
                    </p>
                </div>
            )}
            
            {frame ? (
                <>
                    <img 
                        src={frame} 
                        alt="Stream frame" 
                        style={{ width: '100%', height: 'auto', borderRadius: '8px' }}
                    />
                    
                    {frameStatus && (
                        <div className="stats" style={{marginTop: '10px', fontSize: '0.9em'}}>
                            <p>📦 Tamaño: {(frameStatus.size / 1024).toFixed(2)} KB</p>
                            <p>🕐 Última actualización: {new Date(frameStatus.lastUpdate).toLocaleTimeString()}</p>
                        </div>
                    )}
                </>
            ) : null}
            
            {message && message.type === 'viewer_connected' && (
                <div className="message-info" style={{
                    marginTop: '10px', 
                    padding: '10px', 
                    background: '#e8f5e9', 
                    borderRadius: '4px',
                    fontSize: '0.9em'
                }}>
                    <p>✅ {message.message}</p>
                </div>
            )}
        </div>
    );
};

export default StreamViewer;