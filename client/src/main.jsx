import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { storage } from './state/storage.js';
import { loadStore } from '../../shared/progress.js';
import { getPack } from '../../shared/lang/index.js';
import './styles.css';

/** A friendly way back if anything breaks. Progress is already saved. */
class Recovery extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    if (!this.state.broken) return this.props.children;
    const s = getPack(loadStore(storage).lang).strings;
    return (
      <div className="recovery" role="alert">
        <h1>{s.errorTitle}</h1>
        <p>{s.errorBody}</p>
        <button type="button" className="btn big go" onClick={() => window.location.reload()}>
          {s.reload}
        </button>
      </div>
    );
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Recovery>
      <App />
    </Recovery>
  </StrictMode>,
);
