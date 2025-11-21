import { useDispatch, useSelector } from "react-redux";

const Settings = () => {
    const dispatch = useDispatch();
    const modelEmbedder = useSelector((state) => state.systemSettings.modelEmbedder);
    return (
        <div>
            <h2>Settings</h2>
            <div> 
                <div>model Embeder</div>
                <select 
                    onChange={(e) => dispatch({ type: "systemSettings/setModelEmbedder", payload: e.target.value })}
                    value={modelEmbedder}
                >
                    <option value="openai">OpenAI</option>
                    <option value="google">Google Gemini</option>
                </select>
            </div>
        </div>
    );
};

export default Settings;