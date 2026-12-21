// src/components/home/Navbar.tsx
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { lazy, Suspense, useState } from 'react';
import { LanguageType } from '@/types';
import icoImg from '../../assets/better_infanta_ico.svg';
import { mainNavigation } from '@/data/navigation';
import { WeatherBar } from './Timekeeper-Weather';
import { LANGUAGES } from '@/i18n/languages';
import { Menu } from '@base-ui/react';

const LANGUAGE_FLAGS: Record<LanguageType, string> = {
  en: 'circle-flags:us',
  fil: 'circle-flags:ph',
  ceb: 'circle-flags:ph',
  bcl: 'circle-flags:ph',
  es: 'circle-flags:mx',
  pt: 'circle-flags:br',
};

// 💡 1. Lazy load the Iconify component (0% bundle tax on initial page load)
const LazyIconify = lazy(() =>
  import('@iconify/react').then(m => ({ default: m.Icon }))
);

// 💡 2. Local, ultra-fast icon renderer with a pulsing skeleton fallback
const renderIcon = (iconName: string, className = 'h-4 w-4') => (
  <Suspense
    fallback={
      <div
        className={`${className} bg-gray-200/40 rounded animate-pulse shrink-0`}
      />
    }
  >
    <LazyIconify icon={iconName} className={`${className} shrink-0`} />
  </Suspense>
);

const destinations = [
  { name: 'Infanta', href: 'https://betterinfantaquezon.org' },
  { name: 'Real', href: '/real' },
  { name: 'Gen. Nakar', href: '/nakar' },
  { name: 'Islands', href: '/pogi' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { t, i18n } = useTranslation('common');

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    if (isOpen) {
      setActiveMenu(null);
    }
  };

  const closeMenu = () => {
    setIsOpen(false);
    setActiveMenu(null);
  };

  const toggleSubmenu = (label: string) => {
    setActiveMenu(activeMenu === label ? null : label);
  };

  const changeLanguage = (newLanguage: LanguageType) => {
    void i18n.changeLanguage(newLanguage);
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      {/* Main navigation */}
      <div className="container mx-auto px-8">
                {/* ── Row 1: Logo + hamburger (own div) ── */}
        <div className="flex flex-col items-center py-4">
          <div className="relative flex justify-center items-center w-full">
            <Link to="/" className="flex items-center" onClick={closeMenu}>
              <div>
                <img
                  src={icoImg}
                  alt="Better Infanta Logo"
                  className="w-36 sm:w-48 md:w-80 h-14 sm:h-20 md:h-28 object-contain shrink-0 transition-all duration-300"
                />
              </div>
            </Link>

            {/* Mobile menu button */}
            <div className="absolute right-0 top-0 z-10 flex items-center">
              <button
                onClick={toggleMenu}
                aria-expanded={isOpen}
                aria-label="Toggle main menu"
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-fantas-500 hover:bg-gray-100 focus:outline-none transition-colors"
              >
                {isOpen
                  ? renderIcon('lucide:x', 'block h-6 w-6')
                  : renderIcon('lucide:menu', 'block h-6 w-6')}
              </button>
            </div>
          </div>
        </div>

        {/* ── Row 2: City-name options (own div) ── */}
        <div>
          <nav aria-label="Destinations" className="w-full border-t border-gray-100">
            <ul className="flex flex-wrap items-center py-2 lg:py-4 justify-center gap-6 md:gap-12">
              {destinations.map(dest => (
                <li key={dest.name}>
                  <Link
                    to={dest.href}
                    className="text-fantas-900/90 hover:text-fantas-700 font-axis-subber text-base sm:text-md lowercase transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-fantas-700 hover:after:w-full after:transition-all after:duration-300"
                  >
                    {dest.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="lg:block border-t border-gray-200">
        <WeatherBar renderIcon={renderIcon} />
      </div>

      {/* Mobile menu container */}
      <div className={`${isOpen ? 'block' : 'hidden'}`}>
        <div className="container mx-auto px-4 py-2 space-y-1 bg-white">
          {mainNavigation.map(item => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isSubmenuOpen = activeMenu === item.label;

            return (
              <div key={item.label} className="border-b border-gray-100 last:border-b-0">
                {hasChildren ? (
                  /* Accordion Trigger Button for items with submenu */
                  <button
                    type="button"
                    onClick={() => toggleSubmenu(item.label)}
                    aria-expanded={isSubmenuOpen}
                    className="w-full flex justify-between items-center px-4 py-3 text-sm text-gray-700 font-axis-navbar-focus hover:bg-gray-50 hover:text-fantas-700 uppercase tracking-wider transition-colors"
                  >
                    <span>{t(item.label.toUpperCase())}</span>
                    {renderIcon(
                      'lucide:chevron-down',
                      `h-5 w-5 text-gray-600 transition-transform duration-300 ease-in-out ${
                        isSubmenuOpen ? 'rotate-180 text-fantas-700' : ''
                      }`
                    )}
                  </button>
                ) : (
                  /* Direct Link for items without submenus */
                  <Link
                    to={item.href}
                    onClick={closeMenu}
                    className="block px-4 py-3 text-sm text-gray-700 font-axis-navbar-focus hover:bg-gray-50 hover:text-fantas-700 uppercase tracking-wider transition-colors"
                  >
                    {t(item.label.toUpperCase())}
                  </Link>
                )}

                {/* Animated Accordion Panel */}
                {hasChildren && (
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isSubmenuOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pl-6 py-2 space-y-1 bg-gray-50/80 rounded-md my-1">
                        {item.children?.map(child => (
                          <Link
                            key={child.label}
                            to={child.href}
                            onClick={closeMenu}
                            className="block px-4 py-2 text-sm tracking-wide text-gray-600 hover:bg-fantas-50 hover:text-fantas-700 font-axis-subtitular-focus transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="px-4 py-3 mt-2 border-t border-gray-200">
                      <div className="flex items-center">
                        {renderIcon('heroicons:globe-alt', 'h-6 w-6 text-gray-800 mr-2 shrink-0')}

                        {/* 💡 Base UI Language Selector Menu */}
                        <Menu.Root>
                          <Menu.Trigger className="flex items-center justify-between gap-2 text-sm border border-gray-300 hover:border-fantas-600 px-3 py-1 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-fantas-600 font-axis-navbar-focus tracking-wide transition-all cursor-pointer select-none">
                            {LANGUAGE_FLAGS[i18n.language as LanguageType] && renderIcon(LANGUAGE_FLAGS[i18n.language as LanguageType], 'h-4 w-4 shrink-0')}
                            <span>
                              {LANGUAGES[i18n.language as LanguageType]?.nativeName || 'Select language'}
                            </span>
                            {renderIcon('mynaui:chevron-down-solid', 'h-4 w-4 text-gray-500 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180')}
                          </Menu.Trigger>

                          <Menu.Portal>
                            <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
                              <Menu.Popup className="z-50 min-w-[160px] p-1.5 bg-white border border-gray-200 tracking-wide font-axis-subtitular-focus text-sm origin-[var(--transform-origin)] transition-all duration-200 ease-out data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 outline-none">
                                {Object.entries(LANGUAGES).map(([code, lang]) => {
                                  const isSelected = i18n.language === code;
                                  return (
                                    <Menu.Item
                                      key={code}
                                      onClick={() => changeLanguage(code as LanguageType)}
                                      className="flex items-center justify-between gap-3 px-3 py-1.5 cursor-pointer text-gray-700 hover:bg-fantas-50 hover:text-fantas-950 data-[highlighted]:bg-fantas-50 data-[highlighted]:text-fantas-950 outline-none transition-colors select-none"
                                    >
                                      <span className={`flex items-center gap-2 ${isSelected ? 'font-axis-navbar-focus text-fantas-950' : 'text-gray-700'}`}>
                                        {renderIcon(LANGUAGE_FLAGS[code as LanguageType], 'h-4 w-4 shrink-0')}
                                        {lang.nativeName}
                                      </span>
                                      {isSelected && (
                                        <span className="text-fantas-800 font-axis-navbar-focus text-xs">✓</span>
                                      )}
                                    </Menu.Item>
                                  );
                                })}
                              </Menu.Popup>
                            </Menu.Positioner>
                          </Menu.Portal>
                        </Menu.Root>
                      </div>
                    </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
