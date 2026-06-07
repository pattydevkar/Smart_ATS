'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createJob } from '../../actions/job';
import styles from '../recruiter.module.css';

export default function NewJobPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    description: '',
    requirements: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.department || !formData.location || !formData.description || !formData.requirements) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await createJob(formData);
      if (response.success) {
        router.push('/recruiter');
      } else {
        setError(response.error || 'Failed to create job.');
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Back to Dashboard */}
      <div>
        <Link href="/recruiter" className={styles.backLink}>
          &larr; Back to Recruiter Dashboard
        </Link>
      </div>

      <div className={`${styles.formCard} glass-panel`}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '6px' }}>Publish Job Opening</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Provide complete details below to create a new job posting. AI screening will automatically assess candidates against these parameters.
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--color-error-bg)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: 'var(--color-error)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '14px',
            marginBottom: '20px'
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.formGrid}>
          <div className={styles.formFullWidth}>
            <label htmlFor="title">Job Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Senior Frontend Architect"
              required
            />
          </div>

          <div>
            <label htmlFor="department">Department</label>
            <input
              type="text"
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="e.g. Engineering, Sales, Product"
              required
            />
          </div>

          <div>
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Remote, Mumbai, Hybrid"
              required
            />
          </div>

          <div className={styles.formFullWidth}>
            <label htmlFor="type">Employment Type</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          <div className={styles.formFullWidth}>
            <label htmlFor="description">Job Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={6}
              placeholder="Describe the role, responsibilities, and team environment..."
              required
            ></textarea>
          </div>

          <div className={styles.formFullWidth}>
            <label htmlFor="requirements">Candidate Requirements (For AI Screening)</label>
            <textarea
              id="requirements"
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows={6}
              placeholder="List specific required skills, years of experience, tools, and credentials. Put each on a new line. The AI will screen resumes strictly against these constraints."
              required
            ></textarea>
          </div>

          <div className={`${styles.formActions} ${styles.formFullWidth}`}>
            <Link href="/recruiter" className={styles.secondaryBtn}>
              Cancel
            </Link>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Publishing...' : 'Publish Job opening'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
