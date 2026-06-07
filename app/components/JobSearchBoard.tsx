'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '../applicant.module.css';

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string;
  createdAt: Date;
}

interface JobSearchBoardProps {
  jobs: Job[];
}

export default function JobSearchBoard({ jobs }: JobSearchBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  // Extract unique departments for the dropdown
  const departments = ['All', ...Array.from(new Set(jobs.map((job) => job.department)))];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.requirements.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept = deptFilter === 'All' || job.department === deptFilter;

    return matchesSearch && matchesDept;
  });

  return (
    <>
      {/* Search Bar */}
      <div className={`${styles.searchBar} glass-panel`} data-tour-id="tour-search-bar">
        <div className={styles.searchField}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search jobs by title, skills, or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className={styles.filterSelect}
          style={{ cursor: 'pointer' }}
        >
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept === 'All' ? 'All Departments' : dept}
            </option>
          ))}
        </select>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>🔍</span>
          <h3>No matching job openings found</h3>
          <p style={{ marginTop: '8px', fontSize: '14px' }}>Try modifying your keywords or department filter.</p>
        </div>
      ) : (
        <div className={styles.jobGrid}>
          {filteredJobs.map((job, jobIdx) => (
            <div
              key={job.id}
              className={`${styles.jobCard} glass-panel`}
              data-tour-id={jobIdx === 0 ? 'tour-first-job-card' : undefined}
            >
              <div className={styles.jobHeader}>
                <span className={styles.jobCategory}>{job.department}</span>
                <h3 className={styles.jobTitle}>{job.title}</h3>
                <div className={styles.jobMetaRow}>
                  <span>📍 {job.location}</span>
                  <span>&bull;</span>
                  <span>⏱ {job.type}</span>
                </div>
              </div>
              
              <p className={styles.jobDesc}>{job.description}</p>
              
              <Link
                href={`/jobs/${job.id}/apply`}
                className={styles.applyBtn}
                data-tour-id={jobIdx === 0 ? 'tour-apply-btn' : undefined}
              >
                Apply Now &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
