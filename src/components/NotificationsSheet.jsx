import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { CloseButton, ForwardChevron } from './NavIcons';
import { ROUVIA_EASE } from './MotionPrimitives';

export default function NotificationsSheet({ open, onClose }) {
  const { session, navigate } = useAuth();
  const { notifications, markNotificationsRead, t } = useAppData();

  if (!session) return null;

  const roleNotifs = notifications.filter((n) => n.role === session.role);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="notif-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-40 flex flex-col justify-end bg-black/55 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={t('Notifications', 'الإشعارات')}
          onClick={onClose}
        >
          <motion.div
            key="notif-sheet"
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ duration: 0.28, ease: ROUVIA_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-t-3xl border-t p-4 space-y-3 max-h-[78%] flex flex-col"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              boxShadow: 'var(--shadow-elevated), var(--highlight-inset)',
            }}
          >
            {/* Subtle Sheet Handle */}
            <div className="w-10 h-1 rounded-full mx-auto opacity-30" style={{ backgroundColor: 'var(--text-muted)' }} />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--safe-green-soft)', color: 'var(--safe-green)' }}
                >
                  <Bell className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t('Notifications', 'الإشعارات')}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => markNotificationsRead(session.role)}
                  className="text-[11px] font-semibold flex items-center gap-1 px-2.5 py-1.5 rounded-xl border"
                  style={{
                    color: 'var(--safe-green-text)',
                    backgroundColor: 'var(--safe-green-soft)',
                    borderColor: 'var(--safe-green-border)',
                  }}
                >
                  <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{t('Mark read', 'تحديد كمقروء')}</span>
                </motion.button>
                <CloseButton onClick={onClose} ariaLabel={t('Close notifications', 'إغلاق الإشعارات')} />
              </div>
            </div>

            <div className="overflow-y-auto phone-scroll space-y-2 pr-0.5">
              {roleNotifs.length === 0 ? (
                <div className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t('No notifications right now.', 'لا توجد إشعارات حالياً.')}
                </div>
              ) : (
                roleNotifs.map((n) => (
                  <motion.button
                    key={n.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      markNotificationsRead(session.role);
                      onClose();
                      if (n.targetRoute) navigate(n.targetRoute);
                    }}
                    className="w-full text-start p-3 rounded-2xl border transition flex items-start justify-between gap-2"
                    style={{
                      backgroundColor: n.read ? 'var(--surface-muted)' : 'var(--safe-green-soft)',
                      borderColor: n.read ? 'var(--border)' : 'var(--safe-green-border)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {!n.read && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: 'var(--safe-green)' }}
                          />
                        )}
                        <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                          {t(n.titleEn, n.titleAr)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {t(n.bodyEn, n.bodyAr)}
                      </p>
                      <span className="text-[10px] block" style={{ color: 'var(--text-muted)' }}>
                        {n.time}
                      </span>
                    </div>
                    <ForwardChevron className="w-4 h-4 mt-1 opacity-50" />
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
