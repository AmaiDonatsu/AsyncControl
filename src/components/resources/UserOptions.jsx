import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './styles/UserOptions.css';

const UserOptions = () => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    const handleLogout = async () => {
        try {
            await logout();
            setIsOpen(false);
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    };

    // Get user initials or default char
    const getInitials = () => {
        if (user?.displayName) {
            return user.displayName.charAt(0).toUpperCase();
        }
        if (user?.email) {
            return user.email.charAt(0).toUpperCase();
        }
        return 'U';
    };

    return (
        <div className="user-options-container">
            <button className="user-avatar-btn" onClick={handleToggle} aria-label="User options">
                {user?.photoURL ? (
                    <img src={user.photoURL} alt="User Avatar" className="user-avatar-img" />
                ) : (
                    <span className="user-initials">{getInitials()}</span>
                )}
            </button>

            {isOpen && (
                <div className="user-dropdown-menu">
                    <button className="user-dropdown-item" onClick={handleLogout}>
                        Cerrar sesión
                    </button>
                </div>
            )}
        </div>
    );
}

export default UserOptions;