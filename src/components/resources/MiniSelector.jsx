import React, { useState, useRef, useEffect } from 'react';
import toolBoxIcon from '../../assets/icons/tool-box.png';
import './styles/MiniSelector.css';

const MiniSelector = ({ options = [], onSelect, icon = 'tool-box' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const icons = {
        'tool-box': toolBoxIcon,
    };

    const toggleOpen = () => setIsOpen(!isOpen);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleSelect = (option) => {
        if (onSelect) onSelect(option);
        setIsOpen(false);
    };

    return (
        <div className='container-mini-selector' ref={containerRef}>
            <button className='main-button' onClick={toggleOpen}>
                <img
                    src={icons[icon]}
                    alt="Selector Icon"
                />
            </button>
            
            {isOpen && (
                <div className="options-menu">
                    {options.map((option, index) => (
                        <div 
                            key={index} 
                            className="option-item"
                            onClick={() => handleSelect(option)}
                        >
                            {typeof option === 'string' ? option : option.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MiniSelector;