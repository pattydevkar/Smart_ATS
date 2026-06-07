'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteJob } from '../../actions/job';
import styles from '../recruiter.module.css';

export default function DeleteJobButton({ jobId }: { jobId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (
      !confirm(
        'Are you sure you want to delete this job posting? All candidate data and AI reports for this job will be permanently removed.'
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await deleteJob(jobId);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.error || 'Failed to delete the job opening.');
      }
    });
  };

  return (
    <button
      type="button"
      className={styles.deleteBtn}
      title="Delete Job Opening"
      onClick={handleClick}
      disabled={isPending}
    >
      {isPending ? '⏳' : '🗑'}
    </button>
  );
}
