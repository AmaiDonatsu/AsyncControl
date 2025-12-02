import React from 'react';
import { useSelector } from 'react-redux';
import './StreamViewer.css';
import { useEffect } from 'react';

const StreamViewer = ({ keyId }) => {
    const [dimensions, setDimensions] = React.useState({ width: "100%", height: "100%" });
    const [orientation, setOrientation] = React.useState('horizontal');
    const frame = useSelector(state => state.connections.frames?.[keyId]);
    const frameStatus = useSelector(state => state.connections.frameStatus?.[keyId]);
    const message = useSelector(state => state.connections.messages?.[keyId]);
    const isConnected = useSelector(state => 
        state.connections.activeConnections?.includes(keyId)
    );

    console.log("frameData", JSON.stringify(frame) || "null");
    
    useEffect(() => {
        if (frameStatus && frame.width && frame.height){
            const verticalOrHorizontal = frame.width >= frame.height ? 'horizontal' : 'vertical';
            const [ width, height ] = [ verticalOrHorizontal === 'horizontal' ? "100%" : "auto",
                                      verticalOrHorizontal === 'horizontal' ? "auto" : "100%" ];
            setDimensions({ width, height });
            setOrientation(verticalOrHorizontal);
        }
    }, [ frameStatus ]);

    return (
        <div className="stream-viewer" style={{ "height": dimensions.height, "width": dimensions.width }}>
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
                    className={`stream-image ${orientation}`}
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