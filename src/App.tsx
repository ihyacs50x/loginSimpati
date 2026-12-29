/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useState } from 'react';
import { Eye, EyeOff, LogOut, ScanFace, Loader2, ChevronDown } from 'lucide-react';
import { SchoolLogo } from './components/SchoolLogo';
import { GuidedTour, PIKET_TOUR_STEPS } from './components/GuidedTour';

const SESSION_KEY = 'smkn1mp_guru_logged_in';
const ROLE_KEY = 'smkn1mp_guru_role';
const TOUR_SEEN_KEY = 'simpati_piket_tour_seen';
const PORTAL_PASSWORD = 'smkn1mp';

type AppTabId = 'scanwajah' | 'absensikelas';

interface AppTab {
  id: AppTabId;
  label: string;
  url: string;
}

const APP_TABS: AppTab[] = [
  {
    id: 'scanwajah',
    label: 'Scan Wajah',
    url: 'https://ihyacs50x.github.io/scanwajah/',
  },
  {
    id: 'absensikelas',
    label: 'Absensi dan Poin',
    url: 'https://ihyacs50x.github.io/absenpoin/',
  },
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [selectedRole, setSelectedRole] = useState<AppTabId | ''>('');
  const [usernameError, setUsernameError] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState<AppTabId>(() => {
    try {
      const saved = sessionStorage.getItem(ROLE_KEY);
      return saved === 'absensikelas' ? 'absensikelas' : 'scanwajah';
    } catch {
      return 'scanwajah';
    }
  });
  const [isFrameLoading, setIsFrameLoading] = useState(true);
  const [isExited, setIsExited] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'scanwajah') {
      setIsTourOpen(false);
      return;
    }

    let seen = false;
    try {
      seen = localStorage.getItem(TOUR_SEEN_KEY) === 'true';
    } catch {
      seen = false;
    }

    if (!seen) {
      const timer = window.setTimeout(() => setIsTourOpen(true), 350);
      return () => window.clearTimeout(timer);
    }
  }, [isAuthenticated, activeTab]);

  const handleCloseTour = () => {
    setIsTourOpen(false);
    try {
      localStorage.setItem(TOUR_SEEN_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRole) {
      setUsernameError('Pilih username terlebih dahulu.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Masukkan password terlebih dahulu.');
      return;
    }

    if (password !== PORTAL_PASSWORD) {
      setErrorMessage('Password salah. Silakan coba lagi.');
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
      sessionStorage.setItem(ROLE_KEY, selectedRole);
    } catch {
      // Ignore storage restrictions
    }

    setUsernameError('');
    setErrorMessage('');
    setPassword('');
    setShowPassword(false);
    setActiveTab(selectedRole);
    setIsFrameLoading(true);
    setIsExited(false);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(ROLE_KEY);
    } catch {
      // Ignore storage restrictions
    }

    setIsAuthenticated(false);
    setIsExited(false);
    setSelectedRole('');
    setUsernameError('');
    setPassword('');
    setShowPassword(false);
    setErrorMessage('');
  };

  const handleExitApp = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(ROLE_KEY);
    } catch {
      // Ignore storage restrictions
    }

    setIsAuthenticated(false);
    setSelectedRole('');
    setUsernameError('');
    setPassword('');
    setShowPassword(false);
    setErrorMessage('');

    try {
      window.close();
    } catch {
      // Ignore close restrictions in mobile browsers / PWA
    }

    if (typeof window !== 'undefined' && !window.closed) {
      setIsExited(true);
    }
  };

  const handleSelectTab = (tabId: AppTabId) => {
    if (tabId === activeTab) {
      return;
    }
    setIsFrameLoading(true);
    setActiveTab(tabId);
  };

  const currentTab = APP_TABS.find((tab) => tab.id === activeTab) ?? APP_TABS[0];

  if (isExited) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f4f6f9] px-4">
        <div className="w-full max-w-[420px] bg-white border border-slate-200/90 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-8 sm:p-10 text-center">
          <div className="flex flex-col items-center mb-6">
            <SchoolLogo className="w-20 h-20 sm:w-24 sm:h-24 mb-4" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-school-primary">
              Anda telah keluar
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Browser di HP membatasi penutupan otomatis aplikasi web. Silakan tekan tombol kembali atau tutup jendela ini untuk keluar sepenuhnya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsExited(false)}
            className="w-full min-h-[46px] px-4 py-2.5 text-base font-semibold text-white bg-school-primary hover:bg-school-primary-hover rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-primary transition-colors cursor-pointer"
          >
            Masuk Kembali
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#f4f6f9]">
        <header className="w-full h-16 px-4 sm:px-6 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={handleExitApp}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 pb-16">
          <div className="w-full max-w-[420px] bg-white border border-slate-200/90 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-8 sm:p-10">
            <div className="flex flex-col items-center text-center mb-8">
              <SchoolLogo className="w-24 h-24 sm:w-28 sm:h-28 mb-4" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-school-primary">
                SIMPATI
              </h1>
              <p className="mt-1.5 text-sm font-medium text-slate-700 leading-snug text-balance">
                Sistem Manajemen Piket, Absensi &amp; poin TerintegrasI
              </p>
              <p className="mt-1 text-xs text-slate-500">
                SMK Negeri 1 Murung Pudak
              </p>
            </div>

            <form onSubmit={handleLogin} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="portal-username"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Username
                </label>
                <div className="relative">
                  <select
                    id="portal-username"
                    value={selectedRole}
                    onChange={(e) => {
                      setSelectedRole(e.target.value as AppTabId | '');
                      if (usernameError) {
                        setUsernameError('');
                      }
                    }}
                    aria-invalid={Boolean(usernameError)}
                    aria-describedby={usernameError ? 'username-error' : undefined}
                    className={`w-full min-h-[46px] pl-4 pr-11 text-base bg-slate-50 border rounded-xl appearance-none transition-colors focus:outline-none focus:bg-white cursor-pointer ${
                      selectedRole ? 'text-slate-900' : 'text-slate-400'
                    } ${
                      usernameError
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                        : 'border-slate-300 focus:border-school-primary focus:ring-2 focus:ring-school-primary/15'
                    }`}
                  >
                    <option value="" disabled>
                      Pilih username
                    </option>
                    <option value="scanwajah" className="text-slate-900">
                      Piket Harian
                    </option>
                    <option value="absensikelas" className="text-slate-900">
                      Wali Kelas
                    </option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500"
                    aria-hidden="true"
                  />
                </div>
                {usernameError && (
                  <p
                    id="username-error"
                    role="alert"
                    className="mt-2 text-sm font-medium text-red-700"
                  >
                    {usernameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="portal-password"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="portal-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) {
                        setErrorMessage('');
                      }
                    }}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    autoFocus
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage ? 'password-error' : undefined}
                    className={`w-full min-h-[46px] pl-4 pr-12 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50 border rounded-xl transition-colors focus:outline-none focus:bg-white ${
                      errorMessage
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                        : 'border-slate-300 focus:border-school-primary focus:ring-2 focus:ring-school-primary/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-school-primary rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-school-primary transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {errorMessage && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-2 text-sm font-medium text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 text-base font-semibold text-white bg-school-primary hover:bg-school-primary-hover rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-primary transition-colors cursor-pointer"
              >
                Masuk
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#f4f6f9] overflow-hidden">
      <header className="w-full h-16 px-3 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div
          data-tour="brand"
          className="flex items-center gap-2 sm:gap-3 min-w-0 px-1 py-1 rounded-lg"
        >
          <SchoolLogo className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
          <span className="text-base sm:text-lg font-bold tracking-tight text-school-primary truncate whitespace-nowrap">
            SIMPATI
          </span>
        </div>

        <button
          type="button"
          data-tour="logout"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </header>

      {activeTab === 'scanwajah' && (
        <nav
          aria-label="Pilih aplikasi"
          className="w-full bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center gap-1 sm:gap-2 shrink-0 overflow-x-auto"
          role="tablist"
        >
          {APP_TABS.filter((tab) => tab.id === 'scanwajah').map((tab) => {
            const isActive = tab.id === activeTab;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-tour={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3.5 min-h-[48px] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-school-primary cursor-pointer ${
                  isActive
                    ? 'text-school-primary'
                    : 'text-slate-600 hover:text-school-primary'
                }`}
              >
                <ScanFace className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[3px] bg-school-primary rounded-t-sm"
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}

      <main
        id={`panel-${currentTab.id}`}
        role="tabpanel"
        data-tour="workspace"
        className="relative flex-1 min-h-0 bg-white"
      >
        {isFrameLoading && (
          <div
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#f4f6f9] text-slate-700"
          >
            <Loader2 className="w-7 h-7 animate-spin text-school-primary" aria-hidden="true" />
            <span className="text-sm font-medium">Memuat {currentTab.label}...</span>
          </div>
        )}
        <iframe
          key={currentTab.id}
          data-tour-iframe="true"
          src={currentTab.url}
          title={currentTab.label}
          allow="camera; microphone; geolocation; fullscreen"
          onLoad={() => setIsFrameLoading(false)}
          className="w-full h-full border-0 block bg-white"
        />
      </main>

      {isTourOpen && (
        <GuidedTour
          isOpen={isTourOpen}
          steps={PIKET_TOUR_STEPS}
          activeTab={activeTab}
          onEnsureTab={handleSelectTab}
          onClose={handleCloseTour}
          onComplete={handleCloseTour}
        />
      )}
    </div>
  );
}
