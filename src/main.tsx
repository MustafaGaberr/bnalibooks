import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/codex3d.css';
import './styles/bookshelf.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/reader.css';
import './styles/portal.css';
import './styles/admin.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
