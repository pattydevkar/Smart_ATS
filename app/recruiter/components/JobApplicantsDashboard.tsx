'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '../recruiter.module.css';
import ApplicantDetailsDrawer from './ApplicantDetailsDrawer';
import { updateApplicantStatus } from '../../actions/applicant';

interface ScreeningResult {
  fitScore: number;
  verdict: string;
  summary: string;
  strengths: string;
  weaknesses: string;
  questions: string;
}

interface Applicant {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeUrl: string;
  resumeText: string;
  status: string;
  createdAt: Date;
  screeningResult: ScreeningResult | null;
}

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string;
  applicants: Applicant[];
}

interface JobApplicantsDashboardProps {
  job: Job;
}

export default function JobApplicantsDashboard({ job }: JobApplicantsDashboardProps) {
  const [applicants, setApplicants] = useState<Applicant[]>(job.applicants);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Handle status update from drawer
  const handleStatusUpdate = async (applicantId: string, newStatus: string) => {
    const res = await updateApplicantStatus(applicantId, newStatus, job.id);
    if (res.success && res.applicant) {
      // Update local state
      setApplicants((prev) =>
        prev.map((app) =>
          app.id === applicantId ? { ...app, status: newStatus } : app
        )
      );
      // Update currently selected applicant if drawer is open
      if (selectedApplicant?.id === applicantId) {
        setSelectedApplicant((prev) => prev ? { ...prev, status: newStatus } : null);
      }
    }
  };

  // Filter logic
  const filteredApplicants = applicants.filter((applicant) => {
    const matchesSearch =
      applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.resumeText.toLowerCase().includes(searchTerm.toLowerCase());

    const screening = applicant.screeningResult;
    const matchesVerdict =
      verdictFilter === 'All' || (screening && screening.verdict === verdictFilter);

    const matchesStatus =
      statusFilter === 'All' || applicant.status === statusFilter;

    return matchesSearch && matchesVerdict && matchesStatus;
  });

  const getScoreClass = (score: number) => {
    if (score >= 80) return styles.strong;
    if (score >= 60) return styles.good;
    if (score >= 40) return styles.potential;
    return styles.not;
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Shortlisted':
        return 'badge-strong';
      case 'Contacted':
        return 'badge-good';
      case 'Rejected':
        return 'badge-not';
      default:
        return 'badge-potential';
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Breadcrumb */}
      <div>
        <Link href="/recruiter" className={styles.backLink}>
          &larr; Back to Recruiter Dashboard
        </Link>
      </div>

      {/* Header Info */}
      <div className={styles.headerSection}>
        <div className={styles.titleGroup}>
          <h1>{job.title}</h1>
          <p style={{ display: 'flex', gap: '16px', marginTop: '6px' }}>
            <span>🏢 {job.department}</span>
            <span>📍 {job.location}</span>
            <span>⏱ {job.type}</span>
          </p>
        </div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'right' }}>
          Total Applications: <strong style={{ color: '#fff', fontSize: '18px' }}>{applicants.length}</strong>
        </div>
      </div>

      {/* Search and Filters */}
      <div className={`${styles.searchFilterBar} glass-panel`} style={{ padding: '16px 24px' }}>
        <div className={styles.searchWrapper}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search candidates by name, email, or resume keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={verdictFilter}
          onChange={(e) => setVerdictFilter(e.target.value)}
          className={styles.filterSelect}
        >
          <option value="All">All AI Verdicts</option>
          <option value="Strong Fit">Strong Fit</option>
          <option value="Good Fit">Good Fit</option>
          <option value="Potential Fit">Potential Fit</option>
          <option value="Not a Fit">Not a Fit</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={styles.filterSelect}
        >
          <option value="All">All Hiring Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Contacted">Contacted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Ranking List */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {filteredApplicants.length === 0 ? (
          <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>👥</span>
            <h3>No Applicants Found</h3>
            <p style={{ marginTop: '8px', fontSize: '14px' }}>
              {applicants.length === 0
                ? 'No candidates have applied for this position yet.'
                : 'Try adjusting your search query or filters.'}
            </p>
          </div>
        ) : (
          <table className={styles.candidateTable}>
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center' }}>Rank</th>
                <th>Candidate Details</th>
                <th>AI Verdict</th>
                <th style={{ width: '120px' }}>Fit Score</th>
                <th>Hiring Status</th>
                <th style={{ width: '80px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplicants.map((applicant, index) => {
                const screening = applicant.screeningResult;
                return (
                  <tr
                    key={applicant.id}
                    className={styles.candidateRow}
                    onClick={() => setSelectedApplicant(applicant)}
                  >
                    <td style={{ textAlign: 'center', fontWeight: 'bold', color: index === 0 ? 'var(--accent-secondary)' : 'var(--text-muted)' }}>
                      #{index + 1}
                    </td>
                    <td>
                      <div className={styles.candidateMeta}>
                        <span className={styles.candidateName}>{applicant.name}</span>
                        <span className={styles.candidateContact}>
                          📧 {applicant.email} &bull; 📞 {applicant.phone}
                        </span>
                      </div>
                    </td>
                    <td>
                      {screening ? (
                        <span className={`badge ${
                          screening.verdict === 'Strong Fit' ? 'badge-strong' :
                          screening.verdict === 'Good Fit' ? 'badge-good' :
                          screening.verdict === 'Potential Fit' ? 'badge-potential' : 'badge-not'
                        }`}>
                          {screening.verdict}
                        </span>
                      ) : (
                        <span className="badge" style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)' }}>
                          N/A
                        </span>
                      )}
                    </td>
                    <td>
                      {screening ? (
                        <div className={styles.scoreContainer}>
                          <div className={`${styles.scoreRing} ${getScoreClass(screening.fitScore)}`}>
                            {screening.fitScore}%
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>No Score</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(applicant.status)}`}>
                        {applicant.status}
                      </span>
                    </td>
                    <td className={styles.actionCell} onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setSelectedApplicant(applicant)}
                        title="View Applicant Profile & AI Analysis"
                      >
                        ⚡ View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Drawer */}
      {selectedApplicant && (
        <ApplicantDetailsDrawer
          applicant={selectedApplicant}
          jobTitle={job.title}
          onClose={() => setSelectedApplicant(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}
