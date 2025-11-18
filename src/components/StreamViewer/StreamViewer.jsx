import React from 'react';
import { useSelector } from 'react-redux';
import './StreamViewer.css';

const StreamViewer = ({ keyId }) => {
    const frame = useSelector(state => state.connections.frames?.[keyId]);
    const frameStatus = useSelector(state => state.connections.frameStatus?.[keyId]);
    const message = useSelector(state => state.connections.messages?.[keyId]);
    const isConnected = useSelector(state => 
        state.connections.activeConnections?.includes(keyId)
    );
    
    return (
        <div className="stream-viewer">
            {!isConnected && (
                <div className="stream-status-message warning">
                    <p>⚠️ Conexión perdida</p>
                </div>
            )}
            
            {isConnected && !frame && (
                <div className='streamer-loading-container'>
                    <p>Waiting for stream...</p>
                </div>
            )}
            
            {frame ? (
                <img 
                    src={frame.url} 
                    alt="Stream frame" 
                    className='stream-image'
                />
            ) : null}
            
            {message && message.type === 'viewer_connected' && (
                <div className="stream-toast">
                    <p>✅ {message.message}</p>
                </div>
            )}
        </div>
    );
};

export default StreamViewer;