import React from 'react';
import "./styles/Monitor.css";
const Monitor = ({keys}) => {
    return (
        <div className="monitor-container">
            <h2>Monitor Component</h2>

            <ul className="monitor-list">
                {keys && Array.isArray(keys) && keys.length > 0 ? keys.map((key, index) => (
                    <li key={index}>{key.device}</li>
                )) : <li>No reserved keys found.</li>}
            </ul>

        </div>
    );
};

export default Monitor;
