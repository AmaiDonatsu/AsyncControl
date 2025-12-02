import React from 'react';
import "./styles/ListModal.css";

const ListModal = ({ items, onSelect, onClose, onCleanList }) => {
    return (
        <div className="modal-background" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="card">
                    <div className="card-body">
                        <h2>Sessions</h2>
                        <ul>
                            {items.map((item, index) => (
                                <li onClick={() => onSelect(index, item)} key={item}>{item}</li>
                            ))}
                        </ul>
                        <button onClick={onCleanList}>Clear List</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListModal;