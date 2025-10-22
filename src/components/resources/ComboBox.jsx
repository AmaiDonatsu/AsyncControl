import { useState, useRef, useEffect } from 'react';
import './styles/ComboBox.css';

const ComboBox = ({ options = [], onChange, value, placeholder = "Selecciona una opción..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const comboBoxRef = useRef(null);
    const inputRef = useRef(null);

    // Filtrar opciones basadas en el término de búsqueda
    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Cerrar el dropdown cuando se hace clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (comboBoxRef.current && !comboBoxRef.current.contains(event.target)) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Manejar navegación con teclado
    const handleKeyDown = (e) => {
        if (!isOpen && (e.key === 'Enter' || e.key === 'ArrowDown')) {
            setIsOpen(true);
            return;
        }

        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex(prev =>
                    prev < filteredOptions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
                    handleSelect(filteredOptions[highlightedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setSearchTerm('');
                break;
            default:
                break;
        }
    };

    const handleSelect = (option) => {
        onChange(option.value);
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
    };

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    };

    const getSelectedLabel = () => {
        const selected = options.find(opt => opt.value === value);
        return selected ? selected.label : '';
    };

    return (
        <div className="combobox-container" ref={comboBoxRef}>
            <div className="combobox-input-wrapper" onClick={toggleDropdown}>
                <input
                    ref={inputRef}
                    type="text"
                    className="combobox-input"
                    placeholder={getSelectedLabel() || placeholder}
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        if (!isOpen) setIsOpen(true);
                    }}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsOpen(true)}
                />
                <span className={`combobox-arrow ${isOpen ? 'open' : ''}`}>
                    ▼
                </span>
            </div>

            {isOpen && (
                <ul className="combobox-dropdown">
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((option, index) => (
                            <li
                                key={option.value}
                                className={`combobox-option ${
                                    value === option.value ? 'selected' : ''
                                } ${highlightedIndex === index ? 'highlighted' : ''}`}
                                onClick={() => handleSelect(option)}
                                onMouseEnter={() => setHighlightedIndex(index)}
                            >
                                {option.label}
                                {value === option.value && (
                                    <span className="check-icon">✓</span>
                                )}
                            </li>
                        ))
                    ) : (
                        <li className="combobox-no-results">
                            No se encontraron resultados
                        </li>
                    )}
                </ul>
            )}
        </div>
    );
};

export default ComboBox;