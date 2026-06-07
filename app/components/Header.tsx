'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from '../layout.module.css';

export default function Header() {
  const pathname = usePathname();
  
  const isRecruiter = pathname.startsWith('/recruiter');

  const handleStartTour = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (typeof w.startSmartATSTour === 'function') {
      w.startSmartATSTour();
    }
  };

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        <div className={styles.logoIcon}>A</div>
        <span className={styles.logoText}>SmartATS</span>
      </Link>
      
      <nav className={styles.nav}>
        <Link 
          href="/" 
          data-tour-id="tour-nav-jobs"
          className={`${styles.navLink} ${!isRecruiter && pathname === '/' ? styles.activeNavLink : ''}`}
        >
          Explore Jobs
        </Link>
        <Link 
          href="/recruiter" 
          data-tour-id="tour-nav-dashboard"
          className={`${styles.navLink} ${isRecruiter ? styles.activeNavLink : ''}`}
        >
          Dashboard
        </Link>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Tour trigger button */}
        <button
          onClick={handleStartTour}
          title="Take a guided tour of SmartATS"
          aria-label="Start tutorial tour"
          style={{
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            color: '#c4b5fd',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            fontWeight: '700',
            transition: 'all 0.15s ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget;
            btn.style.background = 'rgba(139, 92, 246, 0.2)';
            btn.style.borderColor = 'rgba(139, 92, 246, 0.6)';
            btn.style.boxShadow = '0 0 12px rgba(139, 92, 246, 0.3)';
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget;
            btn.style.background = 'rgba(139, 92, 246, 0.1)';
            btn.style.borderColor = 'rgba(139, 92, 246, 0.3)';
            btn.style.boxShadow = 'none';
          }}
        >
          ?
        </button>

        {isRecruiter ? (
          <Link href="/" className={styles.portalButton}>
            <span>Candidate View</span>
            <span>→</span>
          </Link>
        ) : (
          <Link
            href="/recruiter"
            data-tour-id="tour-recruiter-portal-btn"
            className={`${styles.portalButton} ${styles.portalButtonActive}`}
          >
            <span>Recruiter Portal</span>
            <span>⚡</span>
          </Link>
        )}
      </div>
    </header>
  );
}
