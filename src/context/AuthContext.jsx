import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  MOCK_AUTHORITY_ACCOUNTS,
  MOCK_CITIZEN_ACCOUNTS,
  maskEmail,
  maskNationalId,
  maskPhone,
} from '../data/mockData';

const SESSION_KEY = 'rouvia_auth_session_v2';
const PUBLIC_ROUTES = ['/login', '/trees'];
const CITIZEN_ROUTES = [
  '/citizen/home',
  '/citizen/report',
  '/citizen/map',
  '/citizen/tracking',
  '/citizen/alerts',
  '/citizen/profile',
  '/citizen/evaluate',
  '/trees',
];
const AUTHORITY_ROUTES = [
  '/authority/dashboard',
  '/authority/reports',
  '/authority/map',
  '/authority/completed',
  '/trees',
];

const AuthContext = createContext(null);

function sanitizeSession(account) {
  if (!account) return null;
  if (account.role === 'citizen') {
    return {
      id: account.id,
      role: 'citizen',
      // Store only masked ID in persisted session storage; keep internal lookup ID separated
      maskedNationalId: maskNationalId(account.nationalId),
      fullName: account.fullName,
      fullNameAr: account.fullNameAr,
      maskedEmail: maskEmail(account.email),
      maskedPhone: maskPhone(account.phone),
      biometricEnabled: Boolean(account.biometricEnabled),
      level: account.level,
      points: account.points,
      verifiedCount: account.verifiedCount,
    };
  }
  return {
    id: account.id,
    role: 'authority',
    badgeId: account.badgeId,
    fullName: account.fullName,
    fullNameAr: account.fullNameAr,
    department: account.department,
    departmentAr: account.departmentAr,
    email: account.email,
    clearance: account.clearance,
  };
}

function normalizeRoute(rawHash) {
  const cleaned = (rawHash || '').replace(/^#/, '');
  if (!cleaned || cleaned === '/') return '/login';
  return cleaned;
}

export function isRouteAllowedForRole(route, session) {
  if (route === '/trees') return true;
  if (route === '/login') return !session;
  if (!session) return false;
  if (session.role === 'citizen') return CITIZEN_ROUTES.includes(route);
  if (session.role === 'authority') return AUTHORITY_ROUTES.includes(route);
  return false;
}

export function getDefaultRoute(session) {
  if (!session) return '/login';
  return session.role === 'authority' ? '/authority/dashboard' : '/citizen/home';
}

export function AuthProvider({ children }) {
  const [citizenDirectory, setCitizenDirectory] = useState(MOCK_CITIZEN_ACCOUNTS);
  const [provisioningRequests, setProvisioningRequests] = useState([
    {
      refId: 'PROV-9021',
      officialName: 'Eng. Omar Sherif',
      department: 'Alexandria Road Maintenance',
      govEmail: 'o.sherif@alex-roads.gov.eg',
      badgeId: 'ENG-ALX-19',
      status: 'Pending Admin Approval',
      submittedAt: '2 hours ago',
    },
  ]);

  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  const [route, setRouteState] = useState(() => {
    const initial = normalizeRoute(window.location.hash);
    return initial;
  });

  const [rbacAlert, setRbacAlert] = useState(null);

  const applyRouteGuard = useCallback(
    (targetRoute, activeSession) => {
      if (targetRoute === '/trees') {
        setRouteState('/trees');
        return '/trees';
      }

      if (targetRoute === '/login') {
        if (activeSession) {
          const fallback = getDefaultRoute(activeSession);
          window.location.hash = fallback;
          setRouteState(fallback);
          return fallback;
        }
        setRouteState('/login');
        return '/login';
      }

      if (!activeSession) {
        setRbacAlert({
          code: 'AUTH_REQUIRED',
          attempted: targetRoute,
          messageEn: 'Authentication required. Please sign in to access protected Rouvia routes.',
          messageAr: 'يرجى تسجيل الدخول أولاً للوصول إلى هذا المسار المحمي.',
        });
        window.location.hash = '/login';
        setRouteState('/login');
        return '/login';
      }

      if (activeSession.role === 'citizen' && targetRoute.startsWith('/authority')) {
        setRbacAlert({
          code: 'FORBIDDEN_AUTHORITY',
          attempted: targetRoute,
          messageEn: 'Access Denied: Citizen accounts cannot access Authority Operations routes.',
          messageAr: 'تم رفض الوصول: حساب المواطن غير مصرح له بالدخول للوحة الجهات المسؤولة.',
        });
        window.location.hash = '/citizen/home';
        setRouteState('/citizen/home');
        return '/citizen/home';
      }

      if (activeSession.role === 'authority' && targetRoute.startsWith('/citizen')) {
        setRbacAlert({
          code: 'FORBIDDEN_CITIZEN',
          attempted: targetRoute,
          messageEn: 'Access Denied: Authority accounts cannot access Citizen personal screens.',
          messageAr: 'تم رفض الوصول: حساب الجهة المسؤولة لا يمكنه الوصول لصفحات المواطنين الشخصية.',
        });
        window.location.hash = '/authority/dashboard';
        setRouteState('/authority/dashboard');
        return '/authority/dashboard';
      }

      if (!CITIZEN_ROUTES.includes(targetRoute) && !AUTHORITY_ROUTES.includes(targetRoute)) {
        const fallback = getDefaultRoute(activeSession);
        window.location.hash = fallback;
        setRouteState(fallback);
        return fallback;
      }

      setRouteState(targetRoute);
      return targetRoute;
    },
    []
  );

  // Sync URL hash changes (supports manual URL editing & browser back/forward)
  useEffect(() => {
    applyRouteGuard(normalizeRoute(window.location.hash), session);

    const onHashChange = () => {
      const next = normalizeRoute(window.location.hash);
      applyRouteGuard(next, session);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [session, applyRouteGuard]);

  const navigate = useCallback(
    (targetRoute) => {
      const guarded = applyRouteGuard(targetRoute, session);
      if (window.location.hash !== `#${guarded}`) {
        window.location.hash = guarded;
      }
    },
    [session, applyRouteGuard]
  );

  const persistSession = (safeUser) => {
    setSession(safeUser);
    try {
      if (safeUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  // Lookup citizen strictly by National ID (never by Full Name)
  const findCitizenByNationalId = (nationalId) => {
    const clean = String(nationalId).replace(/\D/g, '');
    return citizenDirectory.find((c) => c.nationalId === clean) || null;
  };

  const loginCitizenPasscode = (nationalId, passcode) => {
    const account = findCitizenByNationalId(nationalId);
    if (!account) {
      return { ok: false, errorEn: 'No citizen account found for this National ID.', errorAr: 'لا يوجد حساب مواطن مسجل بهذا الرقم القومي.' };
    }
    if (account.passcode !== String(passcode).trim()) {
      return { ok: false, errorEn: 'Invalid passcode for this National ID.', errorAr: 'رمز المرور غير صحيح لهذا الرقم القومي.' };
    }
    const safeUser = sanitizeSession(account);
    persistSession(safeUser);
    setRbacAlert(null);
    window.location.hash = '/citizen/home';
    setRouteState('/citizen/home');
    return { ok: true, user: safeUser };
  };

  const loginCitizenOtp = (nationalId, otpCode) => {
    const account = findCitizenByNationalId(nationalId);
    if (!account) {
      return { ok: false, errorEn: 'No citizen account found for this National ID.', errorAr: 'لا يوجد حساب مواطن مسجل بهذا الرقم القومي.' };
    }
    if (String(otpCode).trim() !== '123456') {
      return { ok: false, errorEn: 'Incorrect OTP code (Mock test OTP is 123456).', errorAr: 'رمز التحقق غير صحيح (الرمز التجريبي هو 123456).' };
    }
    const safeUser = sanitizeSession(account);
    persistSession(safeUser);
    setRbacAlert(null);
    window.location.hash = '/citizen/home';
    setRouteState('/citizen/home');
    return { ok: true, user: safeUser };
  };

  const loginCitizenBiometric = (nationalId) => {
    const account = findCitizenByNationalId(nationalId);
    if (!account) {
      return { ok: false, errorEn: 'Enter a registered 14-digit National ID first.', errorAr: 'أدخل الرقم القومي المسجل أولاً (14 رقماً).' };
    }
    if (!account.biometricEnabled) {
      return {
        ok: false,
        errorEn: 'Face Recognition is not enrolled yet for this account. Use Passcode or OTP.',
        errorAr: 'التعرف على الوجه غير مفعل لهذا الحساب بعد. استخدم رمز المرور أو OTP.',
      };
    }
    const safeUser = sanitizeSession(account);
    persistSession(safeUser);
    setRbacAlert(null);
    window.location.hash = '/citizen/home';
    setRouteState('/citizen/home');
    return { ok: true, user: safeUser };
  };

  const registerCitizen = ({ nationalId, fullName, email, phone, passcode }) => {
    const cleanId = String(nationalId).replace(/\D/g, '');
    if (cleanId.length !== 14) {
      return { ok: false, errorEn: 'National ID must be exactly 14 digits.', errorAr: 'يجب أن يتكون الرقم القومي من 14 رقماً.' };
    }
    if (findCitizenByNationalId(cleanId)) {
      return { ok: false, errorEn: 'This National ID is already registered.', errorAr: 'هذا الرقم القومي مسجل بالفعل.' };
    }
    if (!fullName.trim() || !email.includes('@') || phone.trim().length < 8) {
      return { ok: false, errorEn: 'Provide full name, valid email, and linked phone number.', errorAr: 'يرجى إدخال الاسم الكامل والبريد الإلكتروني ورقم الهاتف.' };
    }
    if (String(passcode).trim().length < 6) {
      return { ok: false, errorEn: 'Passcode must be at least 6 digits.', errorAr: 'يجب أن لا يقل رمز المرور عن 6 أرقام.' };
    }
    const newAccount = {
      id: `cit-${Date.now()}`,
      role: 'citizen',
      nationalId: cleanId,
      fullName: fullName.trim(),
      fullNameAr: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      passcode: String(passcode).trim(),
      biometricEnabled: false,
      level: 1,
      points: 50,
      verifiedCount: 0,
    };
    setCitizenDirectory((prev) => [...prev, newAccount]);
    const safeUser = sanitizeSession(newAccount);
    persistSession(safeUser);
    setRbacAlert(null);
    window.location.hash = '/citizen/home';
    setRouteState('/citizen/home');
    return { ok: true, user: safeUser };
  };

  const loginAuthority = (identifier, passcode, securityToken) => {
    const cleanIdent = String(identifier).trim().toLowerCase();
    const account = MOCK_AUTHORITY_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === cleanIdent || a.badgeId.toLowerCase() === cleanIdent
    );
    if (!account) {
      return {
        ok: false,
        errorEn: 'Authority credentials not recognized. Public self-registration is disabled.',
        errorAr: 'بيانات الجهة غير معتمدة. التسجيل العام غير متاح لحسابات الجهات.',
      };
    }
    if (account.passcode !== String(passcode).trim()) {
      return { ok: false, errorEn: 'Invalid official passcode.', errorAr: 'رمز المرور الرسمي غير صحيح.' };
    }
    if (String(securityToken).trim() !== '4455') {
      return {
        ok: false,
        errorEn: 'Invalid 2FA Hardware/Gov Token (Mock token: 4455).',
        errorAr: 'رمز التحقق الثنائي غير صحيح (الرمز التجريبي: 4455).',
      };
    }
    const safeUser = sanitizeSession(account);
    persistSession(safeUser);
    setRbacAlert(null);
    window.location.hash = '/authority/dashboard';
    setRouteState('/authority/dashboard');
    return { ok: true, user: safeUser };
  };

  const submitAuthorityProvisioning = ({ officialName, department, govEmail, badgeId, justification }) => {
    if (!officialName.trim() || !department.trim() || !govEmail.includes('.gov') || !badgeId.trim()) {
      return {
        ok: false,
        errorEn: 'Requires verified .gov email, department, official name, and badge ID.',
        errorAr: 'يتطلب بريد حكومي (.gov)، اسم الإدارة، الاسم الرسمي، ورقم الكارنيه الوظيفي.',
      };
    }
    const newReq = {
      refId: `PROV-${Math.floor(1000 + Math.random() * 8999)}`,
      officialName: officialName.trim(),
      department: department.trim(),
      govEmail: govEmail.trim(),
      badgeId: badgeId.trim().toUpperCase(),
      justification: justification.trim() || 'Municipal road inspection duties',
      status: 'Pending Admin Approval',
      submittedAt: 'Just now',
    };
    setProvisioningRequests((prev) => [newReq, ...prev]);
    return { ok: true, request: newReq };
  };

  const addCitizenPoints = (delta) => {
    setSession((prev) => {
      if (!prev || prev.role !== 'citizen') return prev;
      const updated = { ...prev, points: (prev.points || 0) + delta };
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const logout = () => {
    persistSession(null);
    setRbacAlert(null);
    window.location.hash = '/login';
    setRouteState('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        route,
        navigate,
        rbacAlert,
        clearRbacAlert: () => setRbacAlert(null),
        findCitizenByNationalId,
        loginCitizenPasscode,
        loginCitizenOtp,
        loginCitizenBiometric,
        registerCitizen,
        loginAuthority,
        submitAuthorityProvisioning,
        provisioningRequests,
        addCitizenPoints,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
