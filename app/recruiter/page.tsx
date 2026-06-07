import Link from 'next/link';
import { getJobs } from '../actions/job';
import { prisma } from '@/lib/db';
import styles from './recruiter.module.css';
import DeleteJobButton from './components/DeleteJobButton';

export const dynamic = 'force-dynamic';

export default async function RecruiterDashboard() {
  const jobsResponse = await getJobs();
  const jobs = jobsResponse.success && jobsResponse.jobs ? jobsResponse.jobs : [];

  // Calculate statistics
  const totalJobs = jobs.length;
  const totalApplicants = jobs.reduce((sum, job) => sum + job._count.applicants, 0);
  
  const avgScoreAggregate = await prisma.screeningResult.aggregate({
    _avg: {
      fitScore: true,
    },
  });
  
  const averageMatchScore = avgScoreAggregate._avg.fitScore 
    ? Math.round(avgScoreAggregate._avg.fitScore) 
    : 0;

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Header */}
      <div className={styles.headerSection}>
        <div className={styles.titleGroup}>
          <h1>Recruiter Workspace</h1>
          <p>Manage job listings, review applicant submissions, and check AI fit scores.</p>
        </div>
        <Link href="/recruiter/new-job" className={styles.primaryBtn} data-tour-id="tour-post-new-job">
          <span>+ Post New Job</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={`${styles.statsCard} glass-panel`}>
          <div className={styles.statsIcon} style={{ color: 'var(--accent-primary)' }}>💼</div>
          <div className={styles.statsInfo}>
            <span className={styles.statsValue}>{totalJobs}</span>
            <span className={styles.statsLabel}>Active Job Openings</span>
          </div>
        </div>
        
        <div className={`${styles.statsCard} glass-panel`}>
          <div className={styles.statsIcon} style={{ color: 'var(--accent-secondary)' }}>👥</div>
          <div className={styles.statsInfo}>
            <span className={styles.statsValue}>{totalApplicants}</span>
            <span className={styles.statsLabel}>Total Applications</span>
          </div>
        </div>

        <div className={`${styles.statsCard} glass-panel`}>
          <div className={`${styles.statsIcon}`} style={{ 
            color: averageMatchScore >= 70 ? 'var(--color-success)' : 'var(--color-warning)' 
          }}>
            ⚡
          </div>
          <div className={styles.statsInfo}>
            <span className={styles.statsValue}>{averageMatchScore}%</span>
            <span className={styles.statsLabel}>Avg. AI Match Score</span>
          </div>
        </div>
      </div>

      {/* Jobs Section */}
      <div className={styles.rankingBoard}>
        <div className={styles.sectionHeader} style={{ fontSize: '18px', color: '#fff', borderBottom: 'none' }}>
          Active Job Positions
        </div>

        {jobs.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
            <h3>No Active Job Openings</h3>
            <p style={{ marginTop: '8px', fontSize: '14px' }}>Get started by publishing your first job position details.</p>
            <Link href="/recruiter/new-job" className={styles.primaryBtn} style={{ display: 'inline-flex', marginTop: '24px' }}>
              Create Job Opening
            </Link>
          </div>
        ) : (
          <div className={styles.jobsGrid}>
            {jobs.map((job) => (
              <div key={job.id} className={`${styles.jobRow} glass-panel`}>
                <div className={styles.jobMeta}>
                  <Link href={`/recruiter/jobs/${job.id}`} className={styles.jobTitle}>
                    {job.title}
                  </Link>
                  <div className={styles.jobDetails}>
                    <span className={styles.jobDetailItem}>🏢 {job.department}</span>
                    <span className={styles.jobDetailItem}>📍 {job.location}</span>
                    <span className={styles.jobDetailItem}>⏱ {job.type}</span>
                    <span className={styles.jobDetailItem} style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
                      👥 {job._count.applicants} {job._count.applicants === 1 ? 'applicant' : 'applicants'}
                    </span>
                  </div>
                </div>

                <div className={styles.jobActions}>
                  <Link
                    href={`/recruiter/jobs/${job.id}`}
                    className={styles.secondaryBtn}
                    data-tour-id="tour-view-candidates"
                  >
                    View Candidates &rarr;
                  </Link>
                  
                  <DeleteJobButton jobId={job.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
