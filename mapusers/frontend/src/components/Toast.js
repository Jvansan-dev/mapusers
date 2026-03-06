import React from 'react';

const icons = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
};

const Toast = ({ message, type = 'info' }) => (
  <div className={`toast ${type}`}>
    <span>{icons[type]}</span>
    <span>{message}</span>
  </div>
);

export default Toast;
