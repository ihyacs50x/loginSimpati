import { useCallback, useEffect, useId, useLayoutEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ClipboardCheck,
  Compass,
  HelpCircle,
  ListChecks,
  LogOut,
  MessageCircle,
  ScanFace,
  UserCheck,
  X,
} from 'lucide-react';

export interface TourStep {
  id: string;
  target: string;
  iframeSelector?: string;
  requireTab?: 'scanwajah' | 'absensikelas';
  title: string;
  description: string;
  note?: string;
  placement?: 'bottom' | 'top' | 'center';
  padding?: number;
  icon:
    | 'brand'
    | 'scanwajah'
    | 'absensikelas'
    | 'camera'
    | 'result'
    | 'whatsapp'
    | 'table'
    | 'tour'
    | 'logout';
}

export const PIKET_TOUR_STEPS: TourStep[] = [
  {
    id: 'brand',
    target: 'brand',
    title: 'Selamat Datang di SIMPATI',
    description:
      'Portal piket resmi SMK Negeri 1 Murung Pudak yang menyatukan aplikasi Scan Wajah dan Absensi Kelas dalam satu layar.',
    placement: 'bottom',
    padding: 8,
    icon: 'brand',
  },
  {
    id: 'tab-scanwajah',
    target: 'tab-scanwajah',
    title: 'Tab Scan Wajah',
    description:
      'Ketuk tab ini untuk membuka aplikasi pemindai wajah guna mencatat keterlambatan siswa secara cepat dan terhubung ke Google Sheets.',
    placement: 'bottom',
    padding: 6,
    icon: 'scanwajah',
  },
  {
    id: 'tab-absensikelas',
    target: 'tab-absensikelas',
    title: 'Tab Absensi Kelas',
    description:
      'Ketuk tab ini untuk beralih ke aplikasi rekap absen dan poin pelanggaran wali kelas tanpa membuka tab browser baru.',
    placement: 'bottom',
    padding: 6,
    icon: 'absensikelas',
  },
  {
    id: 'kamera-scan',
    target: 'workspace',
    iframeSelector: '[data-tour="kamera-scan"]',
    requireTab: 'scanwajah',
    title: '1. Kamera Scan Wajah Real-time',
    description:
      'Tekan Aktifkan Kamera untuk memindai wajah siswa yang terlambat langsung di browser. Gunakan tombol Depan atau Belakang untuk memilih kamera HP atau webcam.',
    note: 'Pastikan izin kamera di browser sudah diaktifkan dan pencahayaan cukup.',
    placement: 'bottom',
    padding: 6,
    icon: 'camera',
  },
  {
    id: 'hasil-dan-daftar',
    target: 'workspace',
    iframeSelector: '[data-tour="hasil-dan-daftar"]',
    requireTab: 'scanwajah',
    title: 'Hasil Pemindaian & Daftar Wajah Baru',
    description:
      'Jika wajah cocok dengan database, data siswa muncul dan keterlambatan otomatis tercatat. Jika belum terdaftar, pilih Kelas dan Nama Lengkap (NISN terisi otomatis) lalu klik Daftarkan Wajah & Catat Terlambat.',
    placement: 'bottom',
    padding: 6,
    icon: 'result',
  },
  {
    id: 'notif-wa',
    target: 'workspace',
    iframeSelector: '[data-tour="notif-wa"]',
    requireTab: 'scanwajah',
    title: '2. Notifikasi WhatsApp Wali Kelas',
    description:
      'Setelah keterlambatan tercatat, panel ini muncul lengkap dengan tombol hijau Kirim WA ke Wali Kelas untuk mengirim pesan otomatis berisi nama siswa, kelas, jam (WITA), dan hitungan keterlambatan.',
    note: 'Panel ini tampil otomatis segera setelah wajah siswa berhasil dicatat.',
    placement: 'bottom',
    padding: 6,
    icon: 'whatsapp',
  },
  {
    id: 'tabel-terlambat',
    target: 'workspace',
    iframeSelector: '[data-tour="tabel-terlambat"]',
    requireTab: 'scanwajah',
    title: '3. Daftar Terlambat Hari Ini',
    description:
      'Seluruh riwayat siswa terlambat hari ini tampil di tabel ini beserta tombol Kirim Ulang WA pada setiap baris. Gunakan tombol Muat Ulang untuk menyinkronkan data terbaru dari Google Sheets.',
    placement: 'top',
    padding: 6,
    icon: 'table',
  },
  {
    id: 'tour-trigger',
    target: 'tour-trigger',
    title: 'Tombol Panduan',
    description:
      'Kapan saja Anda ingin membuka ulang panduan setiap menu dari atas sampai bawah, cukup ketuk tombol Panduan ini.',
    placement: 'bottom',
    padding: 6,
    icon: 'tour',
  },
  {
    id: 'logout',
    target: 'logout',
    title: 'Tombol Logout',
    description:
      'Setelah selesai bertugas piket, ketuk Logout untuk mengakhiri sesi dan mengunci kembali portal dengan password.',
    placement: 'bottom',
    padding: 6,
    icon: 'logout',
  },
];

interface GuidedTourProps {
  isOpen: boolean;
  steps: TourStep[];
  activeTab: 'scanwajah' | 'absensikelas';
  onEnsureTab: (tabId: 'scanwajah' | 'absensikelas') => void;
  onClose: () => void;
  onComplete: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function StepIcon({ icon }: { icon: TourStep['icon'] }) {
  switch (icon) {
    case 'scanwajah':
      return <ScanFace className="w-5 h-5" aria-hidden="true" />;
    case 'absensikelas':
      return <ClipboardCheck className="w-5 h-5" aria-hidden="true" />;
    case 'camera':
      return <Camera className="w-5 h-5" aria-hidden="true" />;
    case 'result':
      return <UserCheck className="w-5 h-5" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className="w-5 h-5" aria-hidden="true" />;
    case 'table':
      return <ListChecks className="w-5 h-5" aria-hidden="true" />;
    case 'tour':
      return <HelpCircle className="w-5 h-5" aria-hidden="true" />;
    case 'logout':
      return <LogOut className="w-5 h-5" aria-hidden="true" />;
    case 'brand':
    default:
      return <Compass className="w-5 h-5" aria-hidden="true" />;
  }
}

export function GuidedTour({
  isOpen,
  steps,
  activeTab,
  onEnsureTab,
  onClose,
  onComplete,
}: GuidedTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [isWorkspaceFallback, setIsWorkspaceFallback] = useState(false);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });
  const maskId = useId();
  const titleId = useId();
  const descId = useId();

  const currentStep = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;

  useEffect(() => {
    if (!isOpen || !currentStep?.requireTab) {
      return;
    }
    if (activeTab !== currentStep.requireTab) {
      onEnsureTab(currentStep.requireTab);
    }
  }, [isOpen, currentStep, activeTab, onEnsureTab]);

  const measureTarget = useCallback(
    (shouldScroll = false) => {
      if (!isOpen || !currentStep) {
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ width: vw, height: vh });

      const pad = currentStep.padding ?? 6;

      // Try targeting inside same-origin iframe first (works when deployed on GitHub Pages)
      if (currentStep.iframeSelector) {
        const iframe = document.querySelector<HTMLIFrameElement>('[data-tour-iframe="true"]');
        if (iframe) {
          const iframeRect = iframe.getBoundingClientRect();
          try {
            const innerDoc = iframe.contentDocument;
            const innerEl = innerDoc?.querySelector<HTMLElement>(currentStep.iframeSelector);
            if (innerEl) {
              if (shouldScroll) {
                innerEl.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                  inline: 'nearest',
                });
              }

              const innerRect = innerEl.getBoundingClientRect();
              const rawTop = iframeRect.top + innerRect.top - pad;
              const rawLeft = iframeRect.left + innerRect.left - pad;
              const rawRight = iframeRect.left + innerRect.right + pad;
              const rawBottom = iframeRect.top + innerRect.bottom + pad;

              const top = Math.max(iframeRect.top + 2, rawTop);
              const left = Math.max(iframeRect.left + 2, rawLeft);
              const right = Math.min(iframeRect.right - 2, rawRight);
              const bottom = Math.min(iframeRect.bottom - 2, rawBottom);

              if (right - left > 20 && bottom - top > 20) {
                setIsWorkspaceFallback(false);
                setTargetRect({
                  top,
                  left,
                  width: right - left,
                  height: bottom - top,
                });
                return;
              }
            }
          } catch {
            // Cross-origin iframe (e.g. preview sandbox) — gracefully fall back to workspace highlight
          }

          // Graceful fallback: spotlight workspace container cleanly
          setIsWorkspaceFallback(true);
          setTargetRect({
            top: Math.max(0, iframeRect.top),
            left: Math.max(0, iframeRect.left),
            width: Math.max(0, Math.min(vw, iframeRect.right) - Math.max(0, iframeRect.left)),
            height: Math.max(0, Math.min(vh, iframeRect.bottom) - Math.max(0, iframeRect.top)),
          });
          return;
        }
      }

      const el = document.querySelector<HTMLElement>(`[data-tour="${currentStep.target}"]`);
      if (!el) {
        setIsWorkspaceFallback(false);
        setTargetRect(null);
        return;
      }

      if (shouldScroll && currentStep.placement !== 'center') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }

      const rect = el.getBoundingClientRect();
      const top = Math.max(0, rect.top - pad);
      const left = Math.max(0, rect.left - pad);
      const right = Math.min(vw, rect.right + pad);
      const bottom = Math.min(vh, rect.bottom + pad);

      setIsWorkspaceFallback(false);
      setTargetRect({
        top,
        left,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
      });
    },
    [isOpen, currentStep],
  );

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    measureTarget(true);

    const t1 = window.setTimeout(() => measureTarget(false), 180);
    const t2 = window.setTimeout(() => measureTarget(false), 450);
    const t3 = window.setTimeout(() => measureTarget(false), 900);

    const onResize = () => measureTarget(false);
    const onScroll = () => measureTarget(false);

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);

    let iframeWin: Window | null = null;
    let iframeEl: HTMLIFrameElement | null = null;
    const onIframeLoad = () => {
      window.setTimeout(() => measureTarget(true), 250);
    };

    if (currentStep?.iframeSelector) {
      iframeEl = document.querySelector<HTMLIFrameElement>('[data-tour-iframe="true"]');
      if (iframeEl) {
        iframeEl.addEventListener('load', onIframeLoad);
        try {
          iframeWin = iframeEl.contentWindow;
          iframeWin?.addEventListener('scroll', onScroll, true);
          iframeWin?.addEventListener('resize', onResize);
        } catch {
          // Cross-origin iframe
        }
      }
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
      if (iframeEl) {
        iframeEl.removeEventListener('load', onIframeLoad);
      }
      if (iframeWin) {
        try {
          iframeWin.removeEventListener('scroll', onScroll, true);
          iframeWin.removeEventListener('resize', onResize);
        } catch {
          // Cross-origin iframe
        }
      }
    };
  }, [isOpen, currentStep, activeTab, measureTarget]);

  const handleNext = useCallback(() => {
    if (isLast) {
      onComplete();
    } else {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }
  }, [isLast, onComplete, steps.length]);

  const handlePrev = useCallback(() => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  if (!isOpen || !currentStep) {
    return null;
  }

  const cardWidth = Math.min(380, viewport.width - 24);
  const edgeMargin = 12;
  const gap = 14;
  const estimatedCardHeight = currentStep.note ? 286 : 244;

  let cardTop = Math.max(edgeMargin, viewport.height / 2 - estimatedCardHeight / 2);
  let cardLeft = (viewport.width - cardWidth) / 2;
  let arrowLeft = cardWidth / 2;
  let showTopArrow = false;
  let showBottomArrow = false;

  if (targetRect && !isWorkspaceFallback && currentStep.placement !== 'center') {
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const rawLeft = targetCenterX - cardWidth / 2;
    cardLeft = Math.min(Math.max(edgeMargin, rawLeft), viewport.width - cardWidth - edgeMargin);
    arrowLeft = Math.min(Math.max(24, targetCenterX - cardLeft), cardWidth - 24);

    const spaceBelow = viewport.height - (targetRect.top + targetRect.height + gap);
    const spaceAbove = targetRect.top - gap;

    if (currentStep.placement === 'top' && spaceAbove >= estimatedCardHeight) {
      cardTop = targetRect.top - estimatedCardHeight - gap;
      showBottomArrow = true;
    } else if (spaceBelow >= estimatedCardHeight) {
      cardTop = targetRect.top + targetRect.height + gap;
      showTopArrow = true;
    } else if (spaceAbove >= estimatedCardHeight) {
      cardTop = targetRect.top - estimatedCardHeight - gap;
      showBottomArrow = true;
    } else {
      // Dock cleanly near bottom without clipping off viewport
      cardTop = Math.max(edgeMargin, viewport.height - estimatedCardHeight - edgeMargin);
    }
  } else if (targetRect) {
    // Workspace fallback: dock cleanly centered-upper inside viewport so content stays visible
    cardTop = Math.max(
      edgeMargin,
      Math.min(
        targetRect.top + Math.max(24, (targetRect.height - estimatedCardHeight) / 2),
        viewport.height - estimatedCardHeight - edgeMargin,
      ),
    );
    cardLeft = (viewport.width - cardWidth) / 2;
  }

  const radius = isWorkspaceFallback ? 0 : 12;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      {/* Dimmed backdrop with smooth spotlight cutout */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        onClick={onClose}
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx={radius}
                ry={radius}
                fill="black"
                className="transition-all duration-300 ease-out"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.62)"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Highlight frame around the active element */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            borderRadius: `${radius}px`,
          }}
        >
          <div
            className="absolute inset-0 border-2 border-school-gold shadow-[0_0_0_4px_rgba(212,166,30,0.22)]"
            style={{ borderRadius: `${radius}px` }}
          />
          {!isWorkspaceFallback && (
            <div
              className="absolute -inset-1 border-2 border-school-gold/70 tour-ring-pulse"
              style={{ borderRadius: `${radius + 4}px` }}
            />
          )}
        </div>
      )}

      {/* Floating tour card */}
      <div
        key={currentStep.id}
        className="fixed z-10 bg-white border border-slate-200 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.28)] p-5 tour-card-enter"
        style={{
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
        }}
      >
        {showTopArrow && (
          <span
            aria-hidden="true"
            className="absolute -top-2 w-4 h-4 bg-white border-l border-t border-slate-200 rotate-45"
            style={{ left: `${arrowLeft - 8}px` }}
          />
        )}
        {showBottomArrow && (
          <span
            aria-hidden="true"
            className="absolute -bottom-2 w-4 h-4 bg-white border-r border-b border-slate-200 rotate-45"
            style={{ left: `${arrowLeft - 8}px` }}
          />
        )}

        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-school-primary/10 text-school-primary flex items-center justify-center shrink-0">
              <StepIcon icon={currentStep.icon} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 tabular-nums">
                Langkah {stepIndex + 1} dari {steps.length}
              </p>
              <h2
                id={titleId}
                className="text-base font-bold text-slate-900 leading-snug"
              >
                {currentStep.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="w-8 h-8 -mr-1 -mt-1 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-school-primary transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p id={descId} className="text-sm text-slate-600 leading-relaxed mb-3">
          {currentStep.description}
        </p>

        {currentStep.note && (
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed mb-3.5">
            {currentStep.note}
          </p>
        )}

        {/* Step progress bar */}
        <div className="flex items-center gap-1 mb-4" aria-hidden="true">
          {steps.map((step, idx) => (
            <div
              key={step.id}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                idx < stepIndex
                  ? 'bg-school-primary/60'
                  : idx === stepIndex
                  ? 'bg-school-primary'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Navigation controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-2 min-h-[38px] text-xs font-semibold text-slate-500 hover:text-slate-800 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-school-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lewati
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[38px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-school-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-school-primary hover:bg-school-primary-hover rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-school-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isLast ? 'Selesai' : 'Lanjut'}</span>
              {isLast ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
