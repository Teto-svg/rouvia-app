import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ClipboardList,
  Compass,
  Home,
  Lock,
  Map as MapIcon,
  Moon,
  Plus,
  ShieldAlert,
  Sparkles,
  Sun,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import RouviaLogo from './components/RouviaLogo';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import TreesInitiativePage from './components/TreesInitiativePage';
import NotificationsSheet from './components/NotificationsSheet';
import CitizenHome from './components/citizen/CitizenHome';
import CitizenReport from './components/citizen/CitizenReport';
import CitizenMap from './components/citizen/CitizenMap';
import CitizenTracking from './components/citizen/CitizenTracking';
import CitizenAlertsHud from './components/citizen/CitizenAlertsHud';
import CitizenProfile from './components/citizen/CitizenProfile';
import CitizenEvaluate from './components/citizen/CitizenEvaluate';
import AuthorityDashboard from './components/authority/AuthorityDashboard';
import { CloseButton } from './components/NavIcons';
import { PageContainer, PressButton, ROUVIA_EASE } from './components/MotionPrimitives';

function RouviaAppShell() {
  const { isDark, toggleTheme } = useTheme();
  const { session, route, navigate, rbacAlert, clearRbacAlert, loginCitizenPasscode, loginAuthority } =
    useAuth();
  const {
    lang,
    toggleLang,
    t,
    isOffline,
    setIsOffline,
    toast,
    showToast,
    setReportDraftState,
    setEvalTargetId,
  } = useAppData();

  const [notifOpen, setNotifOpen] = useState(false);
  // Signature Splash Screen shown once on initial app startup (never repeats on internal navigation)
  const [showSplash, setShowSplash] = useState(true);
  const [splashKey, setSplashKey] = useState(1);

  const isCitizen = session?.role === 'citizen';
  const isAuthority = session?.role === 'authority';

  const sidebarItems = !session
    ? [
        { route: '/login', label: t('1. Auth: Citizen & Authority', '1. الدخول: مواطن / جهة') },
        { route: '/trees', label: t('2. 100M Trees (Guest)', '2. مبادرة 100 مليون شجرة') },
      ]
    : isCitizen
    ? [
        { route: '/citizen/home', label: t('1. Citizen Home', '1. الرئيسية') },
        { route: '/citizen/report', label: t('2. AI Report Problem', '2. بلاغ ذكي (AI)') },
        { route: '/citizen/map', label: t('3. Interactive Hazard Map', '3. خريطة المخاطر') },
        { route: '/citizen/tracking', label: t('4. Report Tracking', '4. متابعة البلاغات') },
        { route: '/citizen/alerts', label: t('5. Driving Mode HUD', '5. وضع القيادة الذكي') },
        { route: '/citizen/profile', label: t('6. Profile (Masked ID)', '6. الملف الشخصي') },
        { route: '/citizen/evaluate', label: t('7. Repair Evaluation', '7. تقييم الإصلاح') },
        { route: '/trees', label: t('8. 100 Million Trees', '8. مبادرة 100 مليون شجرة') },
      ]
    : [
        { route: '/authority/dashboard', label: t('1. Authority Overview', '1. ملخص العمليات') },
        { route: '/authority/reports', label: t('2. Citizen Reports & Triage', '2. البلاغات والتصنيف') },
        { route: '/authority/map', label: t('3. Operations Hazard Map', '3. خريطة العمليات') },
        { route: '/authority/completed', label: t('4. Completed Repairs', '4. مراجعة الإصلاحات') },
      ];

  const runScenario = (type) => {
    setShowSplash(false);
    if (type === 'trees_guest') {
      navigate('/trees');
      showToast(t('100 Million Trees Initiative opened', 'تم فتح مبادرة 100 مليون شجرة'));
      return;
    }

    if (type === 'authority_ops') {
      if (!isAuthority) {
        loginAuthority('ENG-CAIRO-04', '889900', '4455');
      } else {
        navigate('/authority/reports');
      }
      showToast(t('Authority Operations Dashboard active', 'لوحة عمليات الجهة المسؤولة نشطة'));
      return;
    }

    if (type === 'rbac_test') {
      if (!session) {
        navigate('/authority/dashboard');
      } else if (isCitizen) {
        navigate('/authority/dashboard');
      } else {
        navigate('/citizen/profile');
      }
      return;
    }

    if (!isCitizen) {
      loginCitizenPasscode('29805140102345', '246810');
    }

    if (type === 'ai_pothole') {
      setIsOffline(false);
      setReportDraftState((p) => ({
        ...p,
        captureMode: 'photo',
        aiScenario: 'pothole',
        gpsAvailable: true,
        selectedCategory: 'Potholes',
      }));
      navigate('/citizen/report');
      showToast(t('YOLOv8 detected Pothole (94% confidence)', 'رصد YOLOv8 حفرة بدقة 94%'));
    } else if (type === 'duplicate') {
      setIsOffline(false);
      setReportDraftState((p) => ({
        ...p,
        captureMode: 'photo',
        aiScenario: 'duplicate',
        gpsAvailable: true,
        selectedCategory: 'Manholes',
      }));
      navigate('/citizen/report');
      showToast(t('Duplicate detected 18m away — Merge option shown', 'تم رصد بلاغ مكرر على بُعد 18م'));
    } else if (type === 'low_conf') {
      setReportDraftState((p) => ({
        ...p,
        captureMode: 'photo',
        aiScenario: 'low_conf',
        gpsAvailable: false,
      }));
      navigate('/citizen/report');
      showToast(t('Low AI confidence & GPS unavailable — Fallbacks active', 'دقة منخفضة وفقدان GPS — البدائل مفعلة'));
    } else if (type === 'offline_queue') {
      setIsOffline(true);
      navigate('/citizen/report');
      showToast(t('Offline Mode enabled — Drafts queue locally', 'تم تفعيل وضع عدم الاتصال'));
    } else if (type === 'driving_alert') {
      navigate('/citizen/alerts');
      showToast(t('Citizen Driving Mode HUD active', 'وضع القيادة الذكي نشط'));
    } else if (type === 'repair_eval') {
      setEvalTargetId('RV-2031');
      navigate('/citizen/evaluate');
      showToast(t('Compare Before & After repair photos', 'قارن صور الإصلاح قبل وبعد'));
    }
  };

  const renderPhoneBody = () => {
    if (route === '/trees') {
      return <TreesInitiativePage />;
    }
    if (!session || route === '/login') {
      return <AuthScreen />;
    }
    if (isAuthority) {
      return <AuthorityDashboard onOpenNotifications={() => setNotifOpen(true)} />;
    }
    switch (route) {
      case '/citizen/report':
        return <CitizenReport />;
      case '/citizen/map':
        return <CitizenMap />;
      case '/citizen/tracking':
        return <CitizenTracking />;
      case '/citizen/alerts':
        return <CitizenAlertsHud />;
      case '/citizen/profile':
        return <CitizenProfile />;
      case '/citizen/evaluate':
        return <CitizenEvaluate />;
      case '/citizen/home':
      default:
        return <CitizenHome onOpenNotifications={() => setNotifOpen(true)} />;
    }
  };

  const showCitizenBottomNav = isCitizen && route !== '/citizen/alerts' && route !== '/trees';
  const isDrivingHud = isCitizen && route === '/citizen/alerts';

  return (
    <div
      className="min-h-screen transition-colors"
      style={{ background: 'var(--studio-bg-grad)', color: 'var(--text-primary)' }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6 space-y-4">
        {/* ================= STUDIO HEADER ================= */}
        <header
          className="border rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rouvia-glass"
          style={{
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <RouviaLogo className="h-9 sm:h-10 w-auto" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-lg font-extrabold tracking-tight">
                  Rouvia Mobile Platform
                </h1>
                <span
                  className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
                  style={{
                    backgroundColor: 'var(--safe-green-soft)',
                    color: 'var(--safe-green-text)',
                  }}
                >
                  {session
                    ? session.role === 'authority'
                      ? 'Authority Portal'
                      : 'Citizen Portal'
                    : 'Guest & Auth'}
                </span>
              </div>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                AI-Powered Smart Road Safety &amp; Infrastructure Monitoring · Light/Dark &amp; RBAC
              </p>
            </div>
          </div>

          {/* Global Studio Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <PressButton
              onClick={() => {
                setSplashKey((k) => k + 1);
                setShowSplash(true);
              }}
              className="text-xs px-3 py-1.5 rounded-xl border font-semibold transition flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--studio-card-alt)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
              <span>Splash</span>
            </PressButton>

            <PressButton
              onClick={toggleTheme}
              ariaLabel={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              ariaPressed={isDark}
              className="text-xs px-3 py-1.5 rounded-xl border font-semibold transition flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--studio-card-alt)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.75} />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" strokeWidth={1.75} />
                  <span>Dark</span>
                </>
              )}
            </PressButton>

            <PressButton
              onClick={toggleLang}
              ariaLabel="Toggle language between English and Arabic"
              className="text-xs px-3 py-1.5 rounded-xl border font-semibold transition"
              style={{
                backgroundColor: 'var(--studio-card-alt)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              🌐 {lang === 'en' ? 'EN → العربية' : 'العربية → EN'}
            </PressButton>

            <PressButton
              onClick={() => {
                const next = !isOffline;
                setIsOffline(next);
                showToast(
                  next
                    ? t('Offline Mode enabled — Reports queue locally', 'انقطع الاتصال — الحفظ التلقائي مُفعّل')
                    : t('Back online! Ready to sync drafts', 'عاد الاتصال! جاهز لمزامنة البلاغات')
                );
              }}
              className="text-xs px-3 py-1.5 rounded-xl border font-semibold transition flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--studio-card-alt)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              {isOffline ? (
                <WifiOff className="w-3.5 h-3.5 text-amber-500" strokeWidth={1.75} />
              ) : (
                <Wifi className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} />
              )}
              <span>{isOffline ? 'Offline' : 'Online'}</span>
            </PressButton>
          </div>
        </header>

        {/* ================= MAIN 3-COLUMN RESPONSIVE STUDIO ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Panel: Role-Scoped Route Navigation */}
          <aside className="lg:col-span-3 rounded-2xl p-3 space-y-2.5 rouvia-card">
            <div className="px-1.5 py-0.5 flex items-center justify-between">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {session
                  ? isAuthority
                    ? 'Authority Routes'
                    : 'Citizen Routes'
                  : 'Public Auth Route'}
              </span>
              <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                #{route}
              </span>
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar pb-1 lg:pb-0">
              {sidebarItems.map((item) => {
                const active = route === item.route;
                return (
                  <motion.button
                    key={item.route}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setShowSplash(false);
                      navigate(item.route);
                    }}
                    className="shrink-0 text-start px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between gap-2 border"
                    style={
                      active
                        ? {
                            background: 'var(--brand-navy-grad)',
                            color: '#FFFFFF',
                            borderColor: 'var(--brand-navy)',
                            boxShadow: 'var(--shadow-btn-navy)',
                          }
                        : {
                            backgroundColor: 'var(--studio-card-alt)',
                            color: 'var(--text-primary)',
                            borderColor: 'var(--border)',
                          }
                    }
                  >
                    <span className="truncate">{item.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-[#5F9560] shrink-0" />}
                  </motion.button>
                );
              })}
            </div>

            {/* RBAC Security Guard Tester */}
            <div className="pt-2.5 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <Lock className="w-3.5 h-3.5" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
                <span>RBAC Route Protection</span>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {!session
                  ? 'Unauthenticated users are blocked from /citizen/* and /authority/*.'
                  : isCitizen
                  ? 'Citizens cannot access /authority/* routes or Authority tools.'
                  : 'Authorities cannot access /citizen/* personal screens or National IDs.'}
              </p>
              <PressButton
                onClick={() => runScenario('rbac_test')}
                className="w-full text-start px-3 py-2 rounded-xl border text-[11px] font-bold transition"
                style={{
                  backgroundColor: 'var(--sev-critical-soft)',
                  borderColor: 'var(--sev-critical-border)',
                  color: 'var(--sev-critical)',
                }}
              >
                {!session
                  ? 'Test: Open /authority/dashboard'
                  : isCitizen
                  ? 'Test: Force /authority/dashboard'
                  : 'Test: Force /citizen/profile'}
              </PressButton>
            </div>
          </aside>

          {/* Center: Interactive Mobile Viewport */}
          <main className="lg:col-span-5 flex flex-col items-center">
            <div
              className="w-full max-w-[390px] rounded-[38px] sm:rounded-[44px] p-2.5 sm:p-3 border-4 relative"
              style={{
                backgroundColor: 'var(--phone-bezel)',
                borderColor: 'var(--phone-bezel-border)',
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              {/* Speaker / Notch */}
              <div className="w-28 h-5 bg-[#040A14] rounded-b-2xl mx-auto mb-1 flex items-center justify-center gap-2">
                <span className="w-8 h-1 rounded-full bg-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              </div>

              {/* Inner Phone Viewport */}
              <div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="rounded-[28px] sm:rounded-[32px] overflow-hidden flex flex-col h-[690px] relative"
                style={{ background: 'var(--app-bg-grad)', color: 'var(--text-primary)' }}
              >
                {/* Status Bar */}
                <div
                  className="px-5 pt-2 pb-1.5 flex items-center justify-between text-xs font-semibold border-b shrink-0 relative z-20"
                  style={
                    isDrivingHud
                      ? { backgroundColor: '#07172E', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.08)' }
                      : {
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text-primary)',
                          borderColor: 'var(--border)',
                        }
                  }
                >
                  <span>9:41</span>
                  {isOffline && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 text-[10px] font-bold">
                      ⚠ {t('Offline Queue', 'بلا إنترنت')}
                    </span>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span>5G</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* RBAC Access Denied Banner */}
                <AnimatePresence>
                  {rbacAlert && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      role="alert"
                      className="mx-3 mt-2.5 p-2.5 rounded-2xl border text-[11px] flex items-start justify-between gap-2 shrink-0"
                      style={{
                        backgroundColor: 'var(--sev-critical-soft)',
                        borderColor: 'var(--sev-critical-border)',
                        color: 'var(--sev-critical)',
                      }}
                    >
                      <div className="flex items-start gap-1.5">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                        <div>
                          <div className="font-bold">
                            {rbacAlert.code} ({rbacAlert.attempted})
                          </div>
                          <div>{t(rbacAlert.messageEn, rbacAlert.messageAr)}</div>
                        </div>
                      </div>
                      <CloseButton
                        size="sm"
                        onClick={clearRbacAlert}
                        ariaLabel={t('Dismiss alert', 'إغلاق التنبيه')}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Animated Screen Viewport */}
                <div className="flex-1 overflow-y-auto phone-scroll relative">
                  <AnimatePresence mode="wait">
                    <PageContainer key={`${session?.role || 'anon'}-${route}`} className="min-h-full">
                      {renderPhoneBody()}
                    </PageContainer>
                  </AnimatePresence>
                </div>

                {/* Persistent Citizen Bottom Navigation with Glassmorphism & Animated Active Pill */}
                {showCitizenBottomNav && (
                  <nav
                    className="border-t px-2 pt-1.5 pb-2 flex items-end justify-around shrink-0 relative z-20 rouvia-glass"
                    style={{ borderColor: 'var(--border)' }}
                    aria-label={t('Citizen Navigation', 'تنقل المواطن')}
                  >
                    {[
                      { route: '/citizen/home', label: t('Home', 'الرئيسية'), icon: Home },
                      { route: '/citizen/map', label: t('Map', 'الخريطة'), icon: MapIcon },
                      { route: '/citizen/report', label: t('Report', 'بلاغ'), fab: true, icon: Plus },
                      { route: '/citizen/tracking', label: t('Track', 'متابعة'), icon: ClipboardList },
                      { route: '/citizen/profile', label: t('Profile', 'حسابي'), icon: User },
                    ].map((item) => {
                      const Icon = item.icon;
                      if (item.fab) {
                        return (
                          <motion.button
                            key={item.route}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => navigate(item.route)}
                            className="-mt-5 flex flex-col items-center"
                          >
                            <div
                              className="w-12 h-12 rounded-2xl text-white flex items-center justify-center border-4 rouvia-btn-green"
                              style={{ borderColor: 'var(--surface)' }}
                            >
                              <Icon className="w-6 h-6" strokeWidth={2.2} />
                            </div>
                            <span
                              className="text-[11px] font-bold mt-0.5"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {item.label}
                            </span>
                          </motion.button>
                        );
                      }
                      const active =
                        route === item.route ||
                        (item.route === '/citizen/tracking' && route === '/citizen/evaluate');
                      return (
                        <motion.button
                          key={item.route}
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() => navigate(item.route)}
                          className="flex flex-col items-center px-2.5 py-1 relative transition"
                          style={{
                            color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                            fontWeight: active ? 700 : 500,
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            strokeWidth={active ? 2 : 1.75}
                            style={active ? { color: 'var(--safe-green)' } : undefined}
                          />
                          <span className="text-[11px] mt-0.5">{item.label}</span>
                          {active && (
                            <motion.span
                              layoutId="citizen-nav-active-dot"
                              transition={{ duration: 0.22, ease: ROUVIA_EASE }}
                              className="w-4 h-0.5 rounded-full mt-0.5"
                              style={{ backgroundColor: 'var(--safe-green)' }}
                            />
                          )}
                        </motion.button>
                      );
                    })}
                  </nav>
                )}

                {/* Notifications Drawer */}
                <NotificationsSheet open={notifOpen} onClose={() => setNotifOpen(false)} />

                {/* In-Phone Animated Toast */}
                <AnimatePresence>
                  {toast && (
                    <motion.div
                      initial={{ opacity: 0, y: -12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: ROUVIA_EASE }}
                      role="status"
                      className="absolute top-12 left-3 right-3 z-40 text-xs font-semibold px-3.5 py-2.5 rounded-2xl backdrop-blur-md"
                      style={{
                        backgroundColor: 'var(--toast-bg)',
                        color: 'var(--toast-text)',
                        boxShadow: 'var(--shadow-elevated)',
                      }}
                    >
                      {toast}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Signature Animated Splash Screen (Startup & Replayable) */}
                <AnimatePresence>
                  {showSplash && (
                    <SplashScreen key={splashKey} onComplete={() => setShowSplash(false)} />
                  )}
                </AnimatePresence>
              </div>
            </div>
          </main>

          {/* Right Panel: Interactive Scenarios & Theme Tokens */}
          <section className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl p-4 space-y-3 rouvia-card">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Compass className="w-4 h-4" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
                <span>Interactive Scenarios (Citizen &amp; Authority)</span>
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Launch any end-to-end scenario to verify AI triage, offline queuing, Driving Mode, Repair Evaluation, or Authority Dispatch:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {[
                  {
                    id: 'ai_pothole',
                    title: '1. YOLOv8 Pothole Detection (94%)',
                    sub: 'Auto-classifies severity & tags GPS',
                  },
                  {
                    id: 'duplicate',
                    title: '2. Duplicate Report (18m away)',
                    sub: 'Links citizen confirmation instead of spam',
                  },
                  {
                    id: 'low_conf',
                    title: '3. Low AI Conf. (48%) & No GPS',
                    sub: 'Manual category + Drop Pin fallback modal',
                  },
                  {
                    id: 'offline_queue',
                    title: '4. Offline Queue & Auto-Sync',
                    sub: 'Save draft locally & sync on reconnect',
                  },
                  {
                    id: 'driving_alert',
                    title: '5. Citizen Driving Mode HUD',
                    sub: 'High-contrast HUD + Safer Route (+2m)',
                  },
                  {
                    id: 'repair_eval',
                    title: '6. Before/After Repair Evaluation',
                    sub: 'Confirm closure or Reopen & escalate',
                  },
                  {
                    id: 'authority_ops',
                    title: '7. Authority Operations Dashboard',
                    sub: 'Switch to Official portal, filter & dispatch crews',
                  },
                  {
                    id: 'trees_guest',
                    title: '8. 100 Million Trees Initiative',
                    sub: 'Guest & Citizen access + Demo donation flow',
                  },
                ].map((sc) => (
                  <motion.button
                    key={sc.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => runScenario(sc.id)}
                    className="text-start text-xs p-2.5 rounded-xl border transition"
                    style={{
                      backgroundColor: 'var(--studio-card-alt)',
                      borderColor: 'var(--border)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {sc.title}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {sc.sub}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Theme & Brand Token Preview */}
            <div className="rounded-2xl p-4 space-y-3 rouvia-card">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">🎨 Rouvia Design System Tokens</h3>
                <span className="text-[11px] font-mono" style={{ color: 'var(--safe-green-text)' }}>
                  {isDark ? 'dark' : 'light'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { name: 'Brand Navy', val: '#0B1F3A', color: '#0B1F3A' },
                  { name: 'Safe Green', val: '#5F9560', color: '#5F9560' },
                  { name: 'Surface Card', val: 'var(--surface)', color: 'var(--surface)' },
                  { name: 'Critical Alert', val: 'var(--sev-critical)', color: 'var(--sev-critical)' },
                ].map((tok) => (
                  <div
                    key={tok.name}
                    className="flex items-center gap-2 p-2 rounded-xl border"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--studio-card-alt)' }}
                  >
                    <span
                      className="w-5 h-5 rounded-md shrink-0 border"
                      style={{ backgroundColor: tok.color, borderColor: 'var(--border-strong)' }}
                    />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{tok.name}</div>
                      <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {tok.val}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <AppDataProvider>
            <RouviaAppShell />
          </AppDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
