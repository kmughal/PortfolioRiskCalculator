import { useEffect } from 'react';
import './ErrorMessage.css';

interface ErrorMessageProps {
  message: string;
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
}

export function ErrorMessage({ message, onClose, autoClose = true, duration = 5000 }: ErrorMessageProps) {
  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, onClose]);

  return (
    <div className="error-message-overlay" onClick={onClose}>
      <div className="error-message-container" onClick={(e) => e.stopPropagation()}>
        <div className="error-message-icon">⚠️</div>
        <div className="error-message-content">
          <h3 className="error-message-title">Validation Error</h3>
          <p className="error-message-text">{message}</p>
        </div>
        <button className="error-message-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
    </div>
  );
}
