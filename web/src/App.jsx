import { AppProvider } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import PageRouter from './views/PageRouter';
import { BrowserRouter } from 'react-router-dom';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout>
          <PageRouter />
        </AppLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
