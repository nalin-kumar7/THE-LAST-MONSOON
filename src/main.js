import { GameApplication } from './app/GameApplication.js';
import { RuntimeLogger } from './core/RuntimeLogger.js';
import './styles.css';

const logger = new RuntimeLogger();
window.__TL_MOON_LOGGER__ = logger;

window.addEventListener('error', (event) => {
  logger.error('window.error', event.error ?? event.message);
});
window.addEventListener('unhandledrejection', (event) => {
  logger.error('unhandledrejection', event.reason);
});

const canvas = document.querySelector('#game-canvas');
const uiRoot = document.querySelector('#ui-root');

if (!canvas || !uiRoot) {
  logger.error('bootstrap', new Error('Required #game-canvas or #ui-root element is missing.'));
  throw new Error('Game bootstrap failed: required DOM mount point missing.');
}

const app = new GameApplication({ canvas, uiRoot, logger });
window.__TL_MOON_APP__ = app;

app.start().catch((error) => {
  logger.error('startup', error);
  uiRoot.innerHTML = `<section class="fatal-panel"><h1>THE LAST MONSOON</h1><p>The runtime could not start.</p><pre>${escapeHtml(error?.message ?? String(error))}</pre><p>Open the developer console for diagnostics.</p></section>`;
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
