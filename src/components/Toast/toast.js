const listeners = new Set();
let nextId = 1;

function dispatch(type, message, options = {}) {
  const id = nextId++;
  const payload = {
    id,
    type,
    title: options.title || '',
    message,
    duration: options.duration ?? 4000,
  };

  listeners.forEach((listener) => listener(payload));
  return id;
}

export const toast = {
  success: (message, options) => dispatch('success', message, options),
  error: (message, options) => dispatch('error', message, options),
  warning: (message, options) => dispatch('warning', message, options),
  info: (message, options) => dispatch('info', message, options),
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};