import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Globe,
  LogOut,
  MapPin,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';
import { HAZARD_CATEGORIES, MAINTENANCE_TEAMS, REPORT_STATUSES } from '../../data/mockData';
import RouviaLogo from '../RouviaLogo';
import { CloseButton, ForwardChevron } from '../NavIcons';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  DepthCard,
  PressButton,
  ROUVIA_EASE,
  StaggerGrid,
  StaggerItem,
} from '../MotionPrimitives';

export default function AuthorityDashboard({ onOpenNotifications }) {
  const { session, route, navigate, logout } = useAuth();
  const { reports, updateReportByAuthority, notifications, t, lang, toggleLang, showToast } =
    useAppData();
  const { isDark, toggleTheme } = useTheme();

  // Filters
  const [districtFilter, setDistrictFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Inspection / Dispatch Modal
  const [inspectId, setInspectId] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editTeam, setEditTeam] = useState('');
  const [editEta, setEditEta] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Map view state
  const [mapLayer, setMapLayer] = useState('pins');
  const [selectedMapPinId, setSelectedMapPinId] = useState(reports[0]?.id || 'RV-2045');

  const unreadCount = notifications.filter((n) => n.role === 'authority' && !n.read).length;

  const districts = ['All', ...Array.from(new Set(reports.map((r) => r.district)))];

  const filteredReports = reports
    .filter((r) => (districtFilter === 'All' ? true : r.district === districtFilter))
    .filter((r) => (categoryFilter === 'All' ? true : r.cat === categoryFilter))
    .filter((r) => (severityFilter === 'All' ? true : r.sev === severityFilter))
    .filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter))
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const openCount = reports.filter((r) => !['Closed', 'Resolved', 'Duplicate'].includes(r.status)).length;
  const criticalCount = reports.filter(
    (r) => (r.sev === 'Critical' || r.status === 'Reopened') && r.status !== 'Closed'
  ).length;
  const inProgressCount = reports.filter((r) => r.status === 'In Progress' || r.status === 'Assigned').length;
  const completedReports = reports.filter((r) =>
    ['Resolved', 'Closed', 'Reopened'].includes(r.status)
  );

  const inspectedReport = reports.find((r) => r.id === inspectId) || null;

  const openInspector = (rep) => {
    setInspectId(rep.id);
    setEditStatus(rep.status);
    setEditTeam(rep.team);
    setEditEta(rep.eta);
    setEditNotes(rep.notes || '');
  };

  const handleSaveInspection = (e) => {
    e.preventDefault();
    if (!inspectedReport) return;
    updateReportByAuthority(inspectedReport.id, {
      status: editStatus,
      team: editTeam,
      eta: editEta,
      notes: editNotes,
    });
    showToast(
      t(
        `Updated #${inspectedReport.id} → ${editStatus} (${editTeam})`,
        `تم تحديث البلاغ #${inspectedReport.id} ← ${editStatus}`
      )
    );
    setInspectId(null);
  };

  const getSevColor = (sev) => {
    if (sev === 'Critical') return 'var(--sev-critical)';
    if (sev === 'High') return 'var(--sev-high)';
    return 'var(--sev-medium)';
  };

  const getSevSoft = (sev) => {
    if (sev === 'Critical') return 'var(--sev-critical-soft)';
    if (sev === 'High') return 'var(--sev-high-soft)';
    return 'var(--sev-medium-soft)';
  };

  const activeTab =
    route === '/authority/reports'
      ? 'reports'
      : route === '/authority/map'
      ? 'map'
      : route === '/authority/completed'
      ? 'completed'
      : 'dashboard';

  return (
    <div className="flex flex-col min-h-full relative" style={{ background: 'var(--app-bg-grad)' }}>
      {/* Authority Top Operations Header */}
      <header
        className="p-3.5 border-b space-y-2.5 shrink-0 rouvia-glass"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <RouviaLogo className="h-6 w-auto" />
            <div className="min-w-0 border-s ps-2" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--safe-green)' }} strokeWidth={1.75} />
                <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {lang === 'ar' ? session?.fullNameAr : session?.fullName}
                </span>
                <span
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold"
                  style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' }}
                >
                  {session?.badgeId}
                </span>
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {lang === 'ar' ? session?.departmentAr : session?.department}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label={t('Toggle theme', 'تبديل المظهر')}
              className="w-8 h-8 rounded-xl border flex items-center justify-center"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-muted)', color: 'var(--text-primary)' }}
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.75} /> : <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleLang}
              aria-label={t('Switch language', 'تبديل اللغة')}
              className="w-8 h-8 rounded-xl border flex items-center justify-center"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-muted)', color: 'var(--text-primary)' }}
            >
              <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onOpenNotifications}
              aria-label={t('Notifications', 'الإشعارات')}
              className="w-8 h-8 rounded-xl border flex items-center justify-center relative"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-muted)', color: 'var(--text-primary)' }}
            >
              <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
              {unreadCount > 0 && (
                <motion.span
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-2 h-2 rounded-full absolute top-1 right-1"
                  style={{ backgroundColor: 'var(--sev-critical)' }}
                />
              )}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={logout}
              aria-label={t('Sign out', 'تسجيل الخروج')}
              className="w-8 h-8 rounded-xl border flex items-center justify-center"
              style={{ borderColor: 'var(--sev-critical-border)', backgroundColor: 'var(--sev-critical-soft)', color: 'var(--sev-critical)' }}
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
            </motion.button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <nav
          className="grid grid-cols-4 gap-1 p-1 rounded-2xl border text-[11px] font-bold"
          style={{
            backgroundColor: 'var(--surface-muted)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {[
            { id: 'dashboard', route: '/authority/dashboard', label: t('Overview', 'ملخص') },
            { id: 'reports', route: '/authority/reports', label: t('Reports', 'البلاغات') },
            { id: 'map', route: '/authority/map', label: t('Map', 'الخريطة') },
            { id: 'completed', route: '/authority/completed', label: t('Repairs', 'الإصلاحات') },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(tab.route)}
              className="py-1.5 rounded-xl transition"
              style={
                activeTab === tab.id
                  ? { background: 'var(--brand-navy-grad)', color: '#FFFFFF', boxShadow: 'var(--shadow-sm)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {tab.label}
            </motion.button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <div className="p-3.5 space-y-3.5 flex-1">
        {/* ================= OVERVIEW TAB ================= */}
        {activeTab === 'dashboard' && (
          <StaggerGrid className="space-y-3.5">
            {/* KPI Grid */}
            <StaggerItem className="grid grid-cols-3 gap-2">
              <DepthCard className="p-3 rounded-2xl">
                <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--sev-critical)' }}>
                  <AnimatedCounter value={criticalCount} />
                </div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('Critical / Reopened', 'حرج / معاد فتحه')}
                </div>
              </DepthCard>
              <DepthCard className="p-3 rounded-2xl">
                <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--info)' }}>
                  <AnimatedCounter value={inProgressCount} />
                </div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('Dispatched', 'قيد التنفيذ')}
                </div>
              </DepthCard>
              <DepthCard className="p-3 rounded-2xl">
                <div className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--safe-green)' }}>
                  <AnimatedCounter value={openCount} />
                </div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('Open Queue', 'بلاغات مفتوحة')}
                </div>
              </DepthCard>
            </StaggerItem>

            {/* Priority Triage Queue */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {t('Highest Priority Triage', 'أولويات التدخل العاجلة')}
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/authority/reports')}
                  className="text-xs font-bold inline-flex items-center gap-0.5"
                  style={{ color: 'var(--safe-green-text)' }}
                >
                  <span>{t('Manage All', 'إدارة الكل')}</span>
                  <ForwardChevron className="w-3.5 h-3.5" />
                </button>
              </div>

              {reports
                .slice()
                .sort((a, b) => b.priorityScore - a.priorityScore)
                .slice(0, 4)
                .map((r) => (
                  <StaggerItem key={r.id}>
                    <DepthCard interactive className="p-3 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ backgroundColor: getSevSoft(r.sev), color: getSevColor(r.sev) }}
                          >
                            {r.sev} · P{r.priorityScore}
                          </span>
                          <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                            #{r.id}
                          </span>
                        </div>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                          style={{ backgroundColor: 'var(--info-soft)', color: 'var(--info)' }}
                        >
                          {r.status}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                          {t(r.title, r.titleAr)}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          📍 {t(r.loc, r.locAr)} · {r.confirms} {t('confirms', 'تأكيد')} · SLA {r.slaHoursLeft}h
                        </div>
                      </div>

                      <AnimatedProgressBar
                        step={r.step}
                        total={6}
                        color={r.sev === 'Critical' ? 'var(--sev-critical)' : 'var(--info)'}
                      />

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11px] font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
                          👷 {r.team}
                        </span>
                        <PressButton
                          onClick={() => openInspector(r)}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 rouvia-btn-navy"
                        >
                          {t('Inspect & Assign', 'فحص وتوجيه')}
                        </PressButton>
                      </div>
                    </DepthCard>
                  </StaggerItem>
                ))}
            </div>
          </StaggerGrid>
        )}

        {/* ================= REPORTS FILTER & MANAGEMENT TAB ================= */}
        {activeTab === 'reports' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {t(`All Citizen Reports (${filteredReports.length})`, `كافة بلاغات المواطنين (${filteredReports.length})`)}
              </div>
              <PressButton
                onClick={() => setShowFilters((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1"
                style={
                  showFilters
                    ? { background: 'var(--brand-navy-grad)', borderColor: 'var(--brand-navy)', color: '#FFFFFF' }
                    : { backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-primary)' }
                }
              >
                <Filter className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{t('Filters', 'تصفية')}</span>
              </PressButton>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <DepthCard className="p-3 rounded-2xl grid grid-cols-2 gap-2 text-xs">
                    <select
                      value={districtFilter}
                      onChange={(e) => setDistrictFilter(e.target.value)}
                      aria-label="Filter by location"
                      className="p-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                    >
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d === 'All' ? t('All Locations', 'كل المناطق') : d}
                        </option>
                      ))}
                    </select>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      aria-label="Filter by category"
                      className="p-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                    >
                      <option value="All">{t('All Categories', 'كل التصنيفات')}</option>
                      {HAZARD_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'ar' ? c.ar : c.en}
                        </option>
                      ))}
                    </select>

                    <select
                      value={severityFilter}
                      onChange={(e) => setSeverityFilter(e.target.value)}
                      aria-label="Filter by severity"
                      className="p-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                    >
                      <option value="All">{t('All Severities', 'كل مستويات الخطورة')}</option>
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                    </select>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      aria-label="Filter by status"
                      className="p-2 rounded-xl border text-xs"
                      style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                    >
                      <option value="All">{t('All Statuses', 'كل الحالات')}</option>
                      {REPORT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </DepthCard>
                </motion.div>
              )}
            </AnimatePresence>

            {filteredReports.length === 0 ? (
              <DepthCard className="p-6 rounded-2xl text-center space-y-2">
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('No matching reports found', 'لا توجد بلاغات مطابقة للتصفية')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDistrictFilter('All');
                    setCategoryFilter('All');
                    setSeverityFilter('All');
                    setStatusFilter('All');
                  }}
                  className="text-xs font-bold underline"
                  style={{ color: 'var(--safe-green-text)' }}
                >
                  {t('Reset Filters', 'إعادة ضبط')}
                </button>
              </DepthCard>
            ) : (
              <StaggerGrid className="space-y-2.5">
                {filteredReports.map((r) => (
                  <StaggerItem key={r.id}>
                    <DepthCard interactive className="p-3 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                          #{r.id} · {r.cat}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ backgroundColor: getSevSoft(r.sev), color: getSevColor(r.sev) }}
                          >
                            {r.sev}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text-secondary)' }}
                          >
                            {r.status}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        {t(r.title, r.titleAr)}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        📍 {t(r.loc, r.locAr)} ({r.coords})
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t" style={{ borderColor: 'var(--border)' }}>
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          AI {r.aiConfidence}% · {r.team}
                        </span>
                        <PressButton
                          onClick={() => openInspector(r)}
                          className="px-2.5 py-1 rounded-xl text-[11px] font-bold rouvia-btn-green"
                        >
                          {t('Update / Dispatch', 'تحديث وتوجيه')}
                        </PressButton>
                      </div>
                    </DepthCard>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>
        )}

        {/* ================= AUTHORITY INTERACTIVE MAP TAB ================= */}
        {activeTab === 'map' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('Operations Hazard Map', 'خريطة عمليات المخاطر')}
              </h3>
              <div
                className="flex p-0.5 rounded-xl text-[11px] font-semibold border"
                style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)' }}
              >
                <button
                  type="button"
                  onClick={() => setMapLayer('pins')}
                  className="px-2.5 py-0.5 rounded-lg"
                  style={mapLayer === 'pins' ? { backgroundColor: 'var(--surface)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' } : { color: 'var(--text-muted)' }}
                >
                  {t('Pins', 'علامات')}
                </button>
                <button
                  type="button"
                  onClick={() => setMapLayer('heatmap')}
                  className="px-2.5 py-0.5 rounded-lg"
                  style={mapLayer === 'heatmap' ? { background: 'var(--brand-navy-grad)', color: '#FFFFFF' } : { color: 'var(--text-muted)' }}
                >
                  {t('Priority Heat', 'الحرارية')}
                </button>
              </div>
            </div>

            <div
              className="relative rounded-2xl border overflow-hidden h-64"
              style={{ backgroundColor: 'var(--map-land)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
            >
              <svg viewBox="0 0 360 260" className="w-full h-full">
                <rect width="360" height="260" fill="var(--map-land)" />
                <path d="M0,70 Q180,60 360,95" stroke="var(--map-road)" strokeWidth="14" fill="none" />
                <path d="M0,170 Q160,190 360,155" stroke="var(--map-road)" strokeWidth="16" fill="none" />
                <path d="M110,0 L128,260" stroke="var(--map-road)" strokeWidth="12" fill="none" />
                <path d="M245,0 L230,260" stroke="var(--map-road)" strokeWidth="14" fill="none" />
                {mapLayer === 'heatmap' && (
                  <>
                    <circle cx="95" cy="75" r="45" fill="#DC2626" opacity="0.34" />
                    <circle cx="195" cy="120" r="38" fill="#EA580C" opacity="0.28" />
                  </>
                )}
              </svg>

              {reports.map((r, idx) => (
                <motion.button
                  key={r.id}
                  type="button"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: selectedMapPinId === r.id ? 1.2 : 1, opacity: 1 }}
                  transition={{ duration: 0.25, delay: idx * 0.04, ease: ROUVIA_EASE }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedMapPinId(r.id)}
                  style={{ left: `${r.x}%`, top: `${r.y}%`, backgroundColor: getSevColor(r.sev) }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-white text-[10px] font-bold border-2 shadow ${
                    selectedMapPinId === r.id ? 'border-white z-10 ring-2 ring-blue-400' : 'border-white/80'
                  }`}
                >
                  {r.sev === 'Critical' && (
                    <span
                      className="absolute inset-0 rounded-full pulse-ring pointer-events-none"
                      style={{ border: '2px solid var(--sev-critical)' }}
                    />
                  )}
                  <span className="relative z-10">P{r.priorityScore}</span>
                </motion.button>
              ))}
            </div>

            {(() => {
              const sel = reports.find((r) => r.id === selectedMapPinId) || reports[0];
              if (!sel) return null;
              return (
                <DepthCard className="p-3 rounded-2xl flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      #{sel.id} · {t(sel.title, sel.titleAr)}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {sel.coords} · {sel.status} · {sel.team}
                    </div>
                  </div>
                  <PressButton
                    onClick={() => openInspector(sel)}
                    className="px-3 py-2 rounded-xl text-xs font-bold shrink-0 rouvia-btn-navy"
                  >
                    {t('Open', 'فتح')}
                  </PressButton>
                </DepthCard>
              );
            })()}
          </div>
        )}

        {/* ================= COMPLETED REPAIRS REVIEW TAB ================= */}
        {activeTab === 'completed' && (
          <StaggerGrid className="space-y-2.5">
            <h3 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('Completed & Citizen-Reviewed Repairs', 'الإصلاحات المكتملة ومراجعات المواطنين')}
            </h3>

            {completedReports.length === 0 ? (
              <DepthCard className="p-6 rounded-2xl text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                {t('No completed repairs yet.', 'لا توجد إصلاحات مكتملة بعد.')}
              </DepthCard>
            ) : (
              completedReports.map((r) => (
                <StaggerItem key={r.id}>
                  <DepthCard interactive className="p-3.5 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                        #{r.id} · {r.team}
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"
                        style={
                          r.status === 'Closed'
                            ? { backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green-text)' }
                            : r.status === 'Reopened'
                            ? { backgroundColor: 'var(--sev-critical-soft)', color: 'var(--sev-critical)' }
                            : { backgroundColor: 'var(--info-soft)', color: 'var(--info)' }
                        }
                      >
                        <ClipboardCheck className="w-3 h-3" strokeWidth={1.75} />
                        {r.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {t(r.title, r.titleAr)} — {t(r.loc, r.locAr)}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {r.status === 'Closed'
                        ? t('Citizen verified Before/After photos and approved closure.', 'أكد المواطن جودة الإصلاح ووافق على الإغلاق.')
                        : r.status === 'Reopened'
                        ? t('Citizen rejected repair quality — Requires supervisor re-dispatch.', 'رفض المواطن جودة الإصلاح — يتطلب إعادة توجيه.')
                        : t('Awaiting citizen Before/After inspection.', 'بانتظار تقييم المواطن للصور قبل وبعد.')}
                    </div>
                    <PressButton
                      onClick={() => openInspector(r)}
                      className="w-full py-2 rounded-xl border text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {t('Review Evidence & Status', 'مراجعة الأدلة والحالة')}
                    </PressButton>
                  </DepthCard>
                </StaggerItem>
              ))
            )}
          </StaggerGrid>
        )}
      </div>

      {/* ================= INSPECTION, PHOTO EVIDENCE & TEAM DISPATCH MODAL ================= */}
      <AnimatePresence>
        {inspectedReport && (
          <motion.div
            key="inspector-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-40 bg-black/60 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-2.5"
            role="dialog"
            aria-modal="true"
            onClick={() => setInspectId(null)}
          >
            <motion.form
              key="inspector-modal"
              initial={{ y: 24, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 24, scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.24, ease: ROUVIA_EASE }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveInspection}
              className="w-full rounded-3xl border p-4 space-y-3 max-h-[90%] overflow-y-auto phone-scroll"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-elevated), var(--highlight-inset)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-mono font-bold" style={{ color: 'var(--safe-green-text)' }}>
                    #{inspectedReport.id} · {inspectedReport.sev} Priority ({inspectedReport.priorityScore})
                  </div>
                  <h3 className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {t(inspectedReport.title, inspectedReport.titleAr)}
                  </h3>
                </div>
                <CloseButton
                  onClick={() => setInspectId(null)}
                  ariaLabel={t('Close inspection dialog', 'إغلاق نافذة الفحص')}
                />
              </div>

              {/* Submitted Photo Evidence & GPS Verification */}
              <div className="rounded-2xl overflow-hidden border bg-slate-800 relative h-28" style={{ borderColor: 'var(--border)' }}>
                <svg viewBox="0 0 320 120" className="w-full h-full">
                  <rect width="320" height="120" fill="#334155" />
                  <path d="M0,120 L80,20 L240,20 L320,120 Z" fill="#475569" />
                  <ellipse cx="160" cy="75" rx="34" ry="18" fill="#0F172A" />
                  <rect x="115" y="45" width="90" height="52" fill="none" stroke="#22C55E" strokeWidth="2" />
                </svg>
                <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] text-white">
                  <span className="px-2 py-0.5 rounded bg-black/70 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-400" strokeWidth={1.75} />
                    {inspectedReport.coords}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-600/90 font-bold">
                    YOLOv8 {inspectedReport.aiConfidence}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('Update Status', 'تحديث الحالة')}
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full p-2 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  >
                    {REPORT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {t('Assign Maintenance Team', 'تعيين فريق الصيانة')}
                  </label>
                  <select
                    value={editTeam}
                    onChange={(e) => setEditTeam(e.target.value)}
                    className="w-full p-2 rounded-xl border text-xs"
                    style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                  >
                    <option value="Unassigned">{t('Unassigned', 'غير معين')}</option>
                    {MAINTENANCE_TEAMS.map((tm) => (
                      <option key={tm.id} value={tm.name}>
                        {lang === 'ar' ? tm.nameAr : tm.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  {t('Repair ETA / Schedule', 'موعد التنفيذ المتوقع')}
                </label>
                <input
                  type="text"
                  value={editEta}
                  onChange={(e) => setEditEta(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: 'var(--text-secondary)' }}>
                  {t('Authority Inspection Notes', 'ملاحظات الفحص الهندسي')}
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <PressButton
                  onClick={() => setInspectId(null)}
                  className="py-2.5 rounded-xl border text-xs font-bold"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', backgroundColor: 'var(--surface-muted)' }}
                >
                  {t('Cancel', 'إلغاء')}
                </PressButton>
                <PressButton
                  type="submit"
                  className="py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 rouvia-btn-green"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t('Save & Dispatch', 'حفظ وتوجيه')}</span>
                </PressButton>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
