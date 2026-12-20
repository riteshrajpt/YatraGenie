import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import App from './App'
import { refreshAccess, setSessionReceiver } from './api/client'
import { sessionRestored } from './store/authSlice'

setSessionReceiver(session => store.dispatch(sessionRestored(session)));
const root = createRoot(document.getElementById('root')!);
root.render(
  <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', minHeight: '100vh', fontFamily: 'system-ui, sans-serif', color: '#64748b', background: '#f7f9fc' }}>
    Restoring your secure session…
  </div>
);
if (localStorage.getItem('yatra_has_session') === '1') await refreshAccess().catch(() => undefined);

root.render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
