import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import { BrowserRouter } from 'react-router-dom';
import { setupMockServer } from './mocks/setupMockServer.js';
import { toast } from './components/Toast/toast';

window.alert = (msg) => {
  const texto = String(msg ?? '');
  const lower = texto.toLowerCase();

  if (lower.includes('erro') || lower.includes('inválid') || lower.includes('incorret') || lower.includes('falha') || lower.includes('já cadastrad') || lower.includes('não encontrad')) {
    toast.error(texto);
  } else if (lower.includes('preencha') || lower.includes('obrigatóri') || lower.includes('selecione') || lower.includes('atenção')) {
    toast.warning(texto);
  } else if (lower.includes('sucesso') || lower.includes('cadastrad') || lower.includes('atualizad') || lower.includes('adicionad') || lower.includes('excluíd') || lower.includes('removid')) {
    toast.success(texto);
  } else {
    toast.info(texto);
  }
};

if (import.meta.env.VITE_USE_MOCK === 'true') {
  setupMockServer();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);