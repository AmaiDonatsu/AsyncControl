const ListModal = ({ items, onSelect, onClose, onCleanList }) => {
    return (
        <div>
            <div className="modal-background" onClick={onClose}></div>
            
            <div className="modal-content">
                <div className="card">
                    <div className="card-body">
                        <h2>Sessions</h2>
                        <ul>
                            {items.map((item, index) => (
                                <li onClick={() => onSelect(index, item)} key={index}>{item}</li>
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