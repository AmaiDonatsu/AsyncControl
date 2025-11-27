const AwaitingAlert = ({ connectionId }) => {
    return (
        <div className="awaiting-alert">
            <p>Agent is awaiting... (Connection ID: {connectionId})</p>
        </div>
    );
};

export default AwaitingAlert;
