import React from 'react';
import './styles/Skeleton.css';

const Skeleton = ({ 
    variant = 'text', 
    width, 
    height, 
    className = '',
    style = {} 
}) => {
    const styles = {
        width,
        height,
        ...style
    };

    return (
        <div 
            className={`skeleton skeleton-${variant} ${className}`} 
            style={styles}
        />
    );
}

export default Skeleton;