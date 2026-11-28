import { useEffect, useRef, useState } from 'react';
import { toast } from './toast';
import './Toast.css';

const DEFAULT_TITLES = {
  success: 'Sucesso',
  error: 'Erro',
  warning: 'Atenção',
  info: 'Informação',
};

const ICONS = {
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
};

function ToastItem({ item, onRemove }) {
  const [closing, setClosing] = useState(false);
  const timerRef = useRef(null);
  const closingRef = useRef(false);
  const remainingRef = useRef(item.duration);
  const startTimeRef = useRef(Date.now());

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearTimeout(timerRef.current);
    setClosing(true);
    setTimeout(() => onRemove(item.id), 240);
  };

  useEffect(() => {
    if (item.duration <= 0) return;

    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(handleClose, remainingRef.current);

    return () => clearTimeout(timerRef.current);
  }, []);

  const handleMouseEnter = () => {
    if (item.duration <= 0 || closingRef.current) return;
    clearTimeout(timerRef.current);
    remainingRef.current -= Date.now() - startTimeRef.current;
  };

  const handleMouseLeave = () => {
    if (item.duration <= 0 || closingRef.current) return;
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(handleClose, Math.max(remainingRef.current, 300));
  };

  return (
    <div
      className={`toast-item toast-${item.type} ${closing ? 'toast-closing' : ''}`}
      role="alert"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="toast-icon">{ICONS[item.type] || ICONS.info}</div>

      <div className="toast-content">
        <strong className="toast-title">
          {item.title || DEFAULT_TITLES[item.type] || 'Aviso'}
        </strong>
        <p className="toast-message">{item.message}</p>
      </div>

      <button
        type="button"
        className="toast-close"
        onClick={handleClose}
        aria-label="Fechar notificação"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {item.duration > 0 && (
        <div
          className="toast-progress"
          style={{ animationDuration: `${item.duration}ms` }}
        />
      )}
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    return toast.subscribe((newToast) => {
      setToasts((prev) => [...prev.slice(-4), newToast]);
    });
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((item) => (
        <ToastItem key={item.id} item={item} onRemove={removeToast} />
      ))}
    </div>
  );
}