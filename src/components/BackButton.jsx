import React from 'react';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import PropTypes from 'prop-types';

const BackButton = ({ onClick, label = 'Back', variant = 'outline-secondary', className = '', size = 'md' }) => {
  const handleBack = () => {
    if (onClick) {
      onClick();
    } else {
      // Navigate back in browser history (stays within app)
      window.history.back();
    }
  };

  return (
    <Button 
      variant={variant} 
      size={size}
      className={`back-button ${className}`}
      onClick={handleBack}
      style={{ borderRadius: '8px' }}
    >
      <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
      {label}
    </Button>
  );
};

BackButton.propTypes = {
  onClick: PropTypes.func,
  label: PropTypes.string,
  variant: PropTypes.string,
  className: PropTypes.string,
  size: PropTypes.string
};

export default BackButton;
