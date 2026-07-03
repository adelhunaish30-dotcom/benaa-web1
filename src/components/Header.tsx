import { Search, Construction, Bell, User, Menu, X, Languages, Sun, Moon, LogOut, CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { ActiveTab } from '../types';
import { translations } from '../translations';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  cartCount: number;
  lang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: { name: string; email: string } | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  lang,
  setLang,
  theme,
  toggleTheme,
  user,
  onLogout,
  onOpenLogin
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const t = translations[lang];

  const mainNavItems: { label: string; value: ActiveTab }[] = [
    { label: t.tabMaterials, value: 'Materials' },
    { label: t.tabEngineers, value: 'Engineers' },
    { label: t.tabProjects, value: 'Projects' },
    { label: t.tabCalculators, value: 'Tools' }
  ];

  const handleProfileClick = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
  };

  return (
    <header className="bg-card-bg border-b border-brand-outline h-20 sticky top-0 z-50 transition-colors duration-300 font-sans">
      <div className="flex justify-between items-center w-full px-4 md:px-8 max-w-[1440px] mx-auto h-full">

        {/* Brand logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('Materials')}
            className="font-black text-xl md:text-2xl tracking-tight text-brand-dark flex items-center gap-2 hover:opacity-90 transition-all focus:outline-none cursor-pointer"
          >
            <span className="text-primary-brand font-serif font-extrabold text-2xl md:text-3xl">{t.brandName}</span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-5">
            {mainNavItems.map((item) => {
              const isActive = activeTab === item.value || (item.value === 'Tools' && activeTab === 'Calculators');
              return (
                <button
                  key={item.value}
                  onClick={() => setActiveTab(item.value === 'Tools' ? 'Calculators' : item.value)}
                  className={`relative font-bold py-1 text-sm transition-all duration-200 cursor-pointer ${isActive ? 'text-primary-brand border-b-2 border-primary-brand' : 'text-brand-accent hover:text-primary-brand'}`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Controls Section (Always Visible) */}
        <div className="flex items-center gap-1.5 md:gap-3">

          {/* Language Toggle - Visible on Mobile & Desktop */}
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="flex p-2 bg-card-accent-bg hover:bg-brand-outline/20 border border-brand-outline text-brand-dark rounded-full transition-colors cursor-pointer"
            title={lang === 'ar' ? 'English' : 'العربية'}
          >
            <Languages className="w-4 h-4 text-primary-brand" />
            <span className="hidden sm:inline text-[11px] font-bold mx-1">{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Theme Toggle - Visible on Mobile & Desktop */}
          <button
            onClick={toggleTheme}
            className="flex p-2 bg-card-accent-bg hover:bg-brand-outline/20 border border-brand-outline text-brand-dark rounded-full transition-colors cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4 text-primary-brand" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {/* User Profile - Only Desktop (Optional to keep or hide) */}
          <div className="hidden md:block relative">
            <button onClick={handleProfileClick} className={`p-2 rounded-full border transition-all cursor-pointer ${user ? 'border-primary-brand text-primary-brand' : 'border-brand-outline text-brand-accent'}`}>
              <User className="w-4.5 h-4.5" />
            </button>
            {profileDropdownOpen && (
              <div className={`absolute mt-3 w-56 bg-card-bg border border-brand-outline p-4 rounded-2xl shadow-xl z-50 ${lang === 'ar' ? 'left-0' : 'right-0'}`}>
                {user ? (
                  <button onClick={onLogout} className="w-full py-2 bg-red-500/10 text-red-600 text-xs font-bold rounded-xl flex items-center justify-center gap-2">
                    <LogOut size={14} /> {t.logOut}
                  </button>
                ) : (
                  <button onClick={onOpenLogin} className="w-full py-2 bg-primary-brand text-white text-xs font-bold rounded-xl">{t.logIn}</button>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-brand-outline/10 md:hidden text-brand-dark cursor-pointer rounded-full border border-brand-outline"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu - Contains Only 4 Tabs */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card-bg border-b border-brand-outline absolute left-0 right-0 top-20 z-40 shadow-xl animate-in slide-in-from-top duration-300">
          <div className="flex flex-col p-4 gap-2">
            {mainNavItems.map((item) => (
              <button
                key={item.value}
                onClick={() => {
                  setActiveTab(item.value === 'Tools' ? 'Calculators' : item.value);
                  setMobileMenuOpen(false);
                }}
                className={`w-full px-6 py-4 text-start rounded-2xl font-bold text-sm transition-all ${activeTab === item.value || (item.value === 'Tools' && activeTab === 'Calculators')
                  ? 'bg-primary-brand text-white'
                  : 'text-brand-dark bg-card-accent-bg hover:bg-brand-outline/10'
                  }`}
              >
                {item.label}
              </button>
            ))}

            {/* Login button for mobile inside menu if not logged in */}
            {!user && (
              <button
                onClick={() => { onOpenLogin(); setMobileMenuOpen(false); }}
                className="w-full mt-2 py-4 bg-zinc-900 text-white rounded-2xl font-bold text-sm"
              >
                {t.logIn}
              </button>
            )}
            {user && (
              <button
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full mt-2 py-4 bg-red-50 text-red-600 rounded-2xl font-bold text-sm"
              >
                {t.logOut}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}