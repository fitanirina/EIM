import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import { useApp } from '../../context/AppContext';
import Toasts from '../Toasts';

export default function AppLayout({ children }) {
  const { authenticated, mobileMenu, setMobileMenu, sidebarOpen } = useApp();
  const mainClasses = authenticated
    ? `min-h-screen pt-16 pb-24 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-[72px]'}`
    : 'min-h-screen pt-16 pb-24';

  return (
    <div className="min-h-screen bg-eim-bg dark:bg-slate-950">
      <Header />
      {authenticated && <Sidebar />}
      {authenticated && mobileMenu && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileMenu(false)} />
          <Sidebar mobile />
        </>
      )}
      <main className={mainClasses}>
        <div className="container mx-auto px-4 py-6 lg:px-6">
          {children}
        </div>
      </main>
      {authenticated && (
        <footer className={`fixed bottom-0 left-0 right-0 z-30 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-[72px]'}`}>
          <Footer />
        </footer>
      )}
    </div>
  );
}
