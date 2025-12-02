import React, { useState, useEffect } from 'react';
import './styles/Slider.css';

const Slider = ({ min, max, step, value, onChange }) => {
    const [internalValue, setInternalValue] = useState(value);

    const handleChange = (event) => {
        setInternalValue(event.target.value);
        onChange(Number(event.target.value));
    };

    useEffect(() => {
        setInternalValue(value);
    }, [value]);

    return (
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={internalValue}
            onChange={handleChange}
            className="custom-slider"
        />
    );
};

export default Slider;
