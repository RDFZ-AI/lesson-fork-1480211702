import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import './style.css';
import './data.js';
import './workshop.js';
import './platform-identity.js';
import { startWorkshop } from './app.js';

const root = createRoot(document.getElementById('app'));
startWorkshop((html) => {
  flushSync(() => root.render(<div dangerouslySetInnerHTML={{ __html: html }} />));
});
