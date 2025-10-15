import React from 'react';
import ReactDOM from 'react-dom/client';
//import App from './App.tsx';
import './index.css';
//import { HashRouter } from 'react-router-dom'; 
import { registerSW } from 'virtual:pwa-register';
import { PacienteProvider } from './context/PacienteContext.tsx';
import { StarProvider } from "./context/StarContext.tsx";

import AppRouter from "./routes/AppRouter.tsx";
import ErrorBoundary from "./components/ErrorBoundary";


registerSW({ onNeedRefresh: () => {}, onOfflineReady: () => {} });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Pasamos la información del paciente seleccionado por todas las páginas */}
    <ErrorBoundary>
      <PacienteProvider>
        <StarProvider>
          <AppRouter />
        </StarProvider>
      </PacienteProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
