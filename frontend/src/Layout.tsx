import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Book,
  Image as ImageIcon,
  LogOut,
  MessageCircleHeart,
  Mail,
  CheckSquare,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import clsx from 'clsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
    { name: 'Thoughts', path: '/thoughts', icon: <MessageCircleHeart className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
    { name: 'Journal', path: '/journal', icon: <Book className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
    { name: 'Letters', path: '/letters', icon: <Mail className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
    { name: 'Memories', path: '/memories', icon: <ImageIcon className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
    { name: 'Goals', path: '/goals', icon: <CheckSquare className="w-5 h-5 mr-3 md:w-4 md:h-4 md:mr-1.5" /> },
  ];

  return (
    <div className="min-h-[100dvh] bg-ivory flex flex-col w-full overflow-x-hidden">
      {/* Header */}
      <header className="bg-softwhite border-b border-cream sticky top-0 z-50 w-full shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
          <Link
            to="/"
            className="text-2xl font-serif font-semibold text-cocoa flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-sage rounded"
          >
            Juneko
          </Link>
          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={clsx(
                    "flex items-center text-sm font-medium transition-colors py-2",
                    isActive ? "text-sage" : "text-warmgrey hover:text-sage"
                  )}
                >
                  {item.icon}
                  <span className="hidden lg:inline">{item.name}</span>
                </Link>
              );
            })}
          </nav>
          {/* Desktop user actions */}
          <div className="hidden md:flex items-center space-x-4 pl-4 border-l border-cream">
            <span className="text-sm font-serif text-warmgrey truncate max-w-[100px]">{user.first_name}</span>
            <button
              onClick={handleLogout}
              className="text-warmgrey hover:text-rose transition-colors p-2 rounded-lg hover:bg-rose/10 focus:outline-none focus:ring-2 focus:ring-rose"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-3 -mr-3 text-cocoa hover:bg-cream/50 rounded-lg transition-colors focus:outline-none active:bg-cream"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile overlay menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-ivory/95 backdrop-blur-sm overflow-y-auto">
          <nav className="flex flex-col p-4 space-y-2 pb-8">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={clsx(
                    "flex items-center p-4 rounded-xl text-lg font-medium transition-colors min-h-[44px]",
                    isActive ? "bg-sage/10 text-sage" : "bg-softwhite text-cocoa border border-cream shadow-sm"
                  )}
                >
                  {item.icon}
                  {item.name}
                </Link>
              );
            })}
            <div className="h-px bg-cream my-4 w-full" />
            <button
              onClick={handleLogout}
              className="flex items-center p-4 rounded-xl text-lg font-medium bg-rose/10 text-rose border border-rose/20 min-h-[44px]"
            >
              <LogOut className="w-6 h-6 mr-3" />
              Logout ({user.first_name})
            </button>
          </nav>
        </div>
      )}

      {/* Main content */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-warmgrey text-sm font-serif border-t border-cream bg-softwhite mt-auto">
        <p>Made for Habeeb & Nazneen</p>
      </footer>
    </div>
  );
}
