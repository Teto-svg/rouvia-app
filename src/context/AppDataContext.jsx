import { createContext, useContext, useState } from 'react';
import { INITIAL_NOTIFICATIONS, INITIAL_REPORTS } from '../data/mockData';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('rouvia_lang');
      if (saved === 'en' || saved === 'ar') return saved;
    } catch {
      // Ignore
    }
    return 'en';
  });

  const [isOffline, setIsOffline] = useState(false);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [offlineQueue, setOfflineQueue] = useState([
    {
      id: 'DRF-104',
      category: 'Streetlights',
      location: 'Maadi Corniche, Cairo',
      time: 'Saved 14 mins ago',
    },
  ]);

  // Report Screen interactive state (supports GP Test Scenarios)
  const [reportDraftState, setReportDraftState] = useState({
    captureMode: 'photo',
    aiScenario: 'pothole', // pothole | duplicate | low_conf
    gpsAvailable: true,
    selectedCategory: 'Potholes',
    manualPinCoords: '30.0626° N, 31.3456° E',
    description: 'Deep pothole in right lane near Nasr City intersection.',
  });

  // Evaluation Screen interactive state
  const [evalTargetId, setEvalTargetId] = useState('RV-2031');

  // Toast message inside app viewport
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(window.__rouviaToastTimer);
    window.__rouviaToastTimer = setTimeout(() => setToast(null), 3000);
  };

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'ar' : 'en';
      try {
        localStorage.setItem('rouvia_lang', next);
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const t = (en, ar) => (lang === 'ar' ? ar : en);

  const confirmReportPin = (reportId) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, confirms: r.confirms + 1, priorityScore: Math.min(100, r.priorityScore + 2) }
          : r
      )
    );
  };

  const submitNewCitizenReport = ({
    title,
    cat,
    loc,
    sev,
    aiConfidence,
    citizenId,
    coords,
    notes,
  }) => {
    const newId = `RV-${Math.floor(2050 + Math.random() * 900)}`;
    if (isOffline) {
      const draft = {
        id: `DRF-${Math.floor(105 + Math.random() * 890)}`,
        category: cat,
        location: loc,
        time: t('Just now (Offline)', 'الآن (بدون اتصال)'),
      };
      setOfflineQueue((prev) => [draft, ...prev]);
      return { offline: true, draft };
    }

    const newReport = {
      id: newId,
      title: title || `${cat} Hazard`,
      titleAr: `${cat} — بلاغ جديد`,
      cat,
      loc: loc || 'Nasr City, Cairo',
      locAr: loc || 'مدينة نصر، القاهرة',
      district: 'Nasr City',
      coords: coords || '30.0626° N, 31.3456° E',
      sev: sev || 'High',
      aiConfidence: aiConfidence || 94,
      priorityScore: sev === 'Critical' ? 95 : sev === 'High' ? 84 : 62,
      confirms: 1,
      status: aiConfidence < 60 ? 'Needs Info' : 'Verified',
      step: aiConfidence < 60 ? 1 : 2,
      team: 'Unassigned',
      eta: 'Pending Authority Assignment',
      slaHoursLeft: sev === 'Critical' ? 6 : 24,
      date: 'Just now',
      dateAr: 'الآن',
      reporterCitizenId: citizenId || 'cit-1',
      x: Math.floor(22 + Math.random() * 58),
      y: Math.floor(22 + Math.random() * 58),
      notes: notes || 'Submitted via Rouvia Citizen AI Capture.',
      evalOutcome: null,
    };

    setReports((prev) => [newReport, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        role: 'authority',
        titleEn: `New Citizen Report ${newId}`,
        titleAr: `بلاغ مواطن جديد ${newId}`,
        bodyEn: `${cat} (${sev}) reported at ${newReport.loc}.`,
        bodyAr: `تم الإبلاغ عن ${cat} (${sev}) في ${newReport.locAr}.`,
        time: 'Just now',
        read: false,
        targetRoute: '/authority/reports',
      },
      ...prev,
    ]);
    return { offline: false, report: newReport };
  };

  const syncOfflineDrafts = (citizenId) => {
    if (isOffline || offlineQueue.length === 0) return 0;
    const count = offlineQueue.length;
    const syncedReports = offlineQueue.map((d, idx) => ({
      id: `RV-${2060 + idx}`,
      title: `${d.category} (Synced Offline Draft)`,
      titleAr: `${d.category} (مزامنة بلاغ محفوظ)`,
      cat: d.category,
      loc: d.location,
      locAr: d.location,
      district: 'Maadi',
      coords: '29.9602° N, 31.2569° E',
      sev: 'Medium',
      aiConfidence: 87,
      priorityScore: 70,
      confirms: 1,
      status: 'Verified',
      step: 2,
      team: 'Unassigned',
      eta: 'Pending Dispatch',
      slaHoursLeft: 24,
      date: 'Synced just now',
      dateAr: 'تمت المزامنة الآن',
      reporterCitizenId: citizenId || 'cit-1',
      x: 40 + idx * 10,
      y: 65,
      notes: `Synced from offline draft ${d.id}.`,
      evalOutcome: null,
    }));
    setReports((prev) => [...syncedReports, ...prev]);
    setOfflineQueue([]);
    return count;
  };

  // Authority operations: update status, assign maintenance team, add inspection note
  const updateReportByAuthority = (reportId, { status, team, eta, notes }) => {
    const stepMap = {
      Submitted: 1,
      Verified: 2,
      Assigned: 3,
      'In Progress': 4,
      Resolved: 5,
      Closed: 6,
      Reopened: 4,
      Duplicate: 2,
      'Needs Info': 1,
    };

    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: status ?? r.status,
              step: status ? stepMap[status] ?? r.step : r.step,
              team: team ?? r.team,
              eta: eta ?? r.eta,
              notes: notes ?? r.notes,
              evalOutcome: status === 'Resolved' ? null : r.evalOutcome,
            }
          : r
      )
    );

    if (status === 'Resolved') {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          role: 'citizen',
          titleEn: `Repair Completed: ${reportId}`,
          titleAr: `اكتمل الإصلاح: ${reportId}`,
          bodyEn: `Maintenance team finished repair on ${reportId}. Please inspect & confirm closure.`,
          bodyAr: `أنهى فريق الصيانة العمل على البلاغ ${reportId}. يرجى التقييم للتأكيد.`,
          time: 'Just now',
          read: false,
          targetRoute: '/citizen/evaluate',
        },
        ...prev,
      ]);
    }
  };

  // Citizen evaluation outcome (Closed vs Reopened)
  const evaluateReportRepair = (reportId, outcome) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              evalOutcome: outcome,
              status: outcome === 'closed' ? 'Closed' : 'Reopened',
              step: outcome === 'closed' ? 6 : 4,
              eta:
                outcome === 'closed'
                  ? 'Verified & Closed by Citizen'
                  : 'Reopened — Escalated to Supervisor',
              priorityScore: outcome === 'reopened' ? Math.min(100, r.priorityScore + 10) : r.priorityScore,
            }
          : r
      )
    );
  };

  const markNotificationsRead = (role) => {
    setNotifications((prev) =>
      prev.map((n) => (n.role === role ? { ...n, read: true } : n))
    );
  };

  return (
    <AppDataContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t,
        isOffline,
        setIsOffline,
        reports,
        offlineQueue,
        notifications,
        markNotificationsRead,
        confirmReportPin,
        submitNewCitizenReport,
        syncOfflineDrafts,
        updateReportByAuthority,
        evaluateReportRepair,
        reportDraftState,
        setReportDraftState,
        evalTargetId,
        setEvalTargetId,
        toast,
        showToast,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
