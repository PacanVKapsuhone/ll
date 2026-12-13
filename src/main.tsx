import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (!import.meta.env.VITE_SINGLEFILE && 'serviceWorker' in navigator) {
  import('virtual:pwa-register')
    .then(({registerSW}) => registerSW({immediate: true}))
    .catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
