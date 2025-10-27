import Sidebar from '../../components/dashboard/DashboardSidebar';
import styles from '../../assets/styles/dashboard/dashlayout.module.css';
import '@fontsource/poppins';
import { getCurrentYear } from '../../utils/dateUtils';
import {getServerUser} from '@/lib/auth';

export default async function Layout({ children }) {
  const { user } = await getServerUser();
  // Normalize tier from all possible sources (DB, SSR, fallback)
  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    'Free';
  // Normalize username for display (prefer username, fallback to email, then 'User')
  const username = user?.displayName || user?.username || user?.email || 'User';

  // Hide footer for note detail pages (SSR-safe: use user prop or pass pathname from parent if needed)
  // If you want to hide footer for certain routes, pass a prop from parent SSR page
  const hideFooter = false;

  return (
    <div className={`${styles.dashboardLayout} ${styles.darkTheme}`} style={{ fontFamily: 'Poppins, sans-serif' }}>
      <div className={styles.mainWrapper}>
        <div className={styles.sidebarWrapper}>
          <Sidebar user={user} userTier={userTier} username={username} />
        </div>
        <main className={styles.dashboardContent}>
          {children}
        </main>
      </div>
      {!hideFooter && (
        <footer className={styles.dashboardFooter}>
          <p>&copy; {getCurrentYear('2025')} MyNotes</p>
        </footer>
      )}
    </div>
  );
}
