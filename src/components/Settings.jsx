import { useDispatch, useSelector } from "react-redux";
import './styles/Settings.css';
const Settings = () => {
    const dispatch = useDispatch();
    const apiKey = useSelector((state) => state.systemSettings.apikeyEmbedder);

    return (
        <div className="settings-container">
            <div className="settings-glass-panel">
                <h2 className="settings-title">Configuración</h2>
                
                <div className="settings-section">
                    <div className="input-group">
                        <label className="input-label">API Key de Gemini</label>
                        <div className="input-wrapper">
                            <input
                                className="input-field"
                                type="password"
                                value={apiKey || ''}
                                onChange={(e) => dispatch({ type: 'systemSettings/setApikeyEmbedder', payload: e.target.value })}
                                placeholder="sk-..."
                            />
                            <div className="input-highlight"></div>
                        </div>
                        <p className="input-help">Clave para servicios de IA.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;