import { notFound } from 'next/navigation';
import { getJobById } from '../../../actions/job';
import JobApplicantsDashboard from '../../components/JobApplicantsDashboard';

interface JobDetailsPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const dynamic = 'force-dynamic';

export default async function JobDetailsPage({ params }: JobDetailsPageProps) {
  // Support both Promise param types in Next.js 15+
  const resolvedParams = await params;
  const { id } = resolvedParams;
  
  const response = await getJobById(id);

  if (!response.success || !response.job) {
    notFound();
  }

  // Cast types safely to match client dashboard expectations
  const job = {
    ...response.job,
    applicants: response.job.applicants.map((app) => ({
      ...app,
      screeningResult: app.screeningResult ? {
        ...app.screeningResult,
      } : null,
    })),
  };

  return <JobApplicantsDashboard job={job} />;
}
