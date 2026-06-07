import { getJobs } from './actions/job';
import JobSearchBoard from './components/JobSearchBoard';
import styles from './applicant.module.css';

export const dynamic = 'force-dynamic';

export default async function CandidatePortal() {
  const response = await getJobs();
  const jobs = response.success && response.jobs ? response.jobs : [];

  return (
    <div className="animate-fade-in" style={{ width: '100%' }}>
      {/* Hero Header */}
      <section className={styles.hero}>
        <h1>Find Your Next Career Milestone</h1>
        <p>
          Submit your application and let our advanced AI matching platform highlight your core strengths directly to the hiring team.
        </p>
      </section>

      {/* Main Job Board */}
      <section style={{ marginTop: '20px' }}>
        <JobSearchBoard jobs={jobs} />
      </section>
    </div>
  );
}
