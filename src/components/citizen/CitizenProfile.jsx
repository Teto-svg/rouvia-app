import { Globe, Lock, LogOut, Moon, RefreshCw, Shield, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';
import RouviaLogo from '../RouviaLogo';
import { ForwardChevron } from '../NavIcons';
import { DepthCard, PressButton, StaggerGrid, StaggerItem } from '../MotionPrimitives';

export default function CitizenProfile() {
  const { session, logout, addCitizenPoints } = useAuth();
  const { t, lang, toggleLang, isOffline, offlineQueue, syncOfflineDrafts, showToast } = useAppData();
  const { isDark, toggleTheme } = useTheme();

  const displayName = lang === 'ar' ? session?.fullNameAr || session?.fullName : session?.fullName;
  const initials = (session?.fullName || 'SA')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSyncAll = () => {
    if (isOffline) {
      showToast(t('Still offline — switch to Online Mode to sync', 'لا يزال الاتصال مقطوعاً — فعّل الإنترنت للمزامنة'));
      return;
    }
    const synced = syncOfflineDrafts(session?.id);
    if (synced > 0) {
      addCitizenPoints(synced * 15);
      showToast(
        t(
          `${synced} offline draft(s) uploaded for AI verification!`,
          `تم رفع ${synced} مسودة للتحقق بالذكاء الاصطناعي!`
        )
      );
    }
  };

  return (
    <StaggerGrid className="p-4 space-y-4">
      {/* Citizen Identity Card */}
      <StaggerItem>
        <div
          className="text-white rounded-3xl p-4 flex items-center gap-3.5 border border-white/10"
          style={{
            background: 'var(--brand-navy-hero)',
            boxShadow: 'var(--shadow-elevated), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold shrink-0"
            style={{ background: 'var(--safe-green-grad)', boxShadow: 'var(--shadow-btn-green)' }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold truncate">{displayName}</div>
            <div className="text-xs text-emerald-300 font-semibold">
              🛡️ {t(`Road Guardian · Level ${session?.level ?? 4}`, `حامي الطريق · المستوى ${session?.level ?? 4}`)}
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              {session?.points ?? 420} {t('Safety Points', 'نقطة أمان')} · {session?.verifiedCount ?? 14}{' '}
              {t('Verified Reports', 'بلاغاً مؤكداً')}
            </div>
          </div>
        </div>
      </StaggerItem>

      {/* NATIONAL ID PRIVACY CARD (Strictly Masked — No Reveal Toggle) */}
      <StaggerItem>
        <DepthCard className="rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              <Shield className="w-4 h-4" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
              <span>{t('Citizen Identity (Protected)', 'هوية المواطن (محمية)')}</span>
            </div>
            <span
              className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' }}
            >
              <Lock className="w-3 h-3" strokeWidth={1.75} />
              {t('Masked', 'مقنّع')}
            </span>
          </div>

          <div
            className="p-2.5 rounded-xl border flex items-center justify-between"
            style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
          >
            <div>
              <div className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t('National ID (Primary Identifier)', 'الرقم القومي (المعرف الأساسي)')}
              </div>
              <div
                className="text-sm font-mono font-bold tracking-wider mt-0.5 select-none"
                style={{ color: 'var(--text-primary)' }}
                aria-label={t('Partially masked National ID', 'الرقم القومي مقنّع جزئياً')}
              >
                {session?.maskedNationalId || '298*********45'}
              </div>
            </div>
            <Lock className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" strokeWidth={1.75} />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
              <div style={{ color: 'var(--text-muted)' }}>{t('Linked Email', 'البريد المرتبط')}</div>
              <div className="font-mono font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {session?.maskedEmail}
              </div>
            </div>
            <div className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
              <div style={{ color: 'var(--text-muted)' }}>{t('Linked Phone', 'الهاتف المرتبط')}</div>
              <div className="font-mono font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {session?.maskedPhone}
              </div>
            </div>
          </div>
        </DepthCard>
      </StaggerItem>

      {/* Offline Drafts Queue */}
      <StaggerItem>
        <DepthCard className="rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              📥 {t('Offline Drafts Queue', 'مسودات وضع عدم الاتصال')} ({offlineQueue.length})
            </span>
            <PressButton
              onClick={handleSyncAll}
              className="text-xs font-bold flex items-center gap-1"
              style={{ color: isOffline ? 'var(--text-muted)' : 'var(--safe-green-text)' }}
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{t('Sync All', 'مزامنة الكل')}</span>
            </PressButton>
          </div>

          {offlineQueue.length === 0 ? (
            <div className="text-xs py-2 text-center" style={{ color: 'var(--text-muted)' }}>
              {t('All reports synced with Rouvia server.', 'جميع البلاغات تمت مزامنتها بنجاح.')}
            </div>
          ) : (
            offlineQueue.map((d) => (
              <div
                key={d.id}
                className="p-2.5 rounded-xl border flex items-center justify-between text-xs"
                style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                <div className="min-w-0">
                  <div className="font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {d.category} ({d.id})
                  </div>
                  <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {d.location} · {d.time}
                  </div>
                </div>
                <span
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
                  style={{ backgroundColor: 'var(--sev-medium-soft)', color: 'var(--sev-medium)' }}
                >
                  {t('Queued', 'معلّق')}
                </span>
              </div>
            ))
          )}
        </DepthCard>
      </StaggerItem>

      {/* Preferences & Settings */}
      <StaggerItem>
        <DepthCard className="rounded-2xl divide-y text-xs overflow-hidden">
          <div className="p-3.5 flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
            <div>
              <div className="font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('Anonymous Public Reporting', 'إخفاء الهوية على الخريطة العامة')}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {t('National ID & personal info hidden from public map', 'بياناتك الشخصية محمية ولا تظهر للعامة')}
              </div>
            </div>
            <span
              className="px-2 py-0.5 rounded-full font-bold text-[11px]"
              style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' }}
            >
              ON
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            className="w-full p-3.5 flex items-center justify-between text-start transition"
            style={{ borderColor: 'var(--border)' }}
          >
            <span className="font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              {isDark ? <Moon className="w-4 h-4 text-blue-400" strokeWidth={1.75} /> : <Sun className="w-4 h-4 text-amber-500" strokeWidth={1.75} />}
              <span>{t('Appearance Theme', 'مظهر التطبيق')}</span>
            </span>
            <span className="font-semibold" style={{ color: 'var(--safe-green-text)' }}>
              {isDark ? t('Dark Mode', 'الوضع الداكن') : t('Light Mode', 'الوضع الفاتح')}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className="w-full p-3.5 flex items-center justify-between text-start"
            style={{ borderColor: 'var(--border)' }}
          >
            <span className="font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Globe className="w-4 h-4" style={{ color: 'var(--info)' }} strokeWidth={1.75} />
              <span>{t('App Language', 'لغة التطبيق')}</span>
            </span>
            <span className="font-semibold" style={{ color: 'var(--safe-green-text)' }}>
              {lang === 'en' ? 'English (LTR)' : 'العربية (RTL)'}
            </span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full p-3.5 flex items-center justify-between text-start font-bold"
            style={{ color: 'var(--sev-critical)', borderColor: 'var(--border)' }}
          >
            <span className="flex items-center gap-2">
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
              <span>{t('Sign Out', 'تسجيل الخروج')}</span>
            </span>
            <ForwardChevron className="w-4 h-4" />
          </button>
        </DepthCard>
      </StaggerItem>

      {/* Transparent Official App Branding Footer */}
      <StaggerItem className="pt-1 pb-2 flex flex-col items-center gap-1 opacity-90">
        <RouviaLogo className="h-7 w-auto" />
        <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('AI-Powered Smart Road Safety & Infrastructure Monitoring', 'مراقبة سلامة الطرق والبنية التحتية بالذكاء الاصطناعي')}
        </span>
      </StaggerItem>
    </StaggerGrid>
  );
}
