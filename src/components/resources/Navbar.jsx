import React from 'react';
import './styles/Navbar.css'
const Navbar = ({ children, className = '', ...props }) => {
  return (
    <nav className={`navbar-container ${className}`} {...props}>
      {children}
    </nav>
  );
};

export default Navbar;


