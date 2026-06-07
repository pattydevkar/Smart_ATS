import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getJobById } from '../../../actions/job';
import ApplyForm from './ApplyForm';
import styles from '@/app/applicant.module.css';

interface ApplyPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const dynamic = 'force-dynamic';

export default async function ApplyPage({ params }: ApplyPageProps) {
  // Support both Promise param types in Next.js 15+
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const response = await getJobById(id);

  if (!response.success || !response.job) {
    notFound();
  }

  // Cast type to simple job structure needed for ApplyForm
  const job = {
    id: response.job.id,
    title: response.job.title,
    department: response.job.department,
    location: response.job.location,
    type: response.job.type,
  };

  return (
    <div className={`${styles.applyWrapper} animate-fade-in`}>
      {/* Back to Job Board */}
      <Link href="/" className={styles.backLink}>
        &larr; Back to Job Board
      </Link>

      {/* Header */}
      <div className={styles.applyHeader}>
        <span className={styles.jobCategory}>{job.department}</span>
        <h1>{job.title}</h1>
        <p style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>
          <span>📍 {job.location}</span>
          <span>&bull;</span>
          <span>⏱ {job.type}</span>
        </p>
      </div>

      {/* Apply Form Component */}
      <ApplyForm job={job} />
    </div>
  );
}
