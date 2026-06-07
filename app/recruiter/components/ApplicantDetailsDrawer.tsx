'use client';

import { useState } from 'react';
import styles from '../recruiter.module.css';

interface ScreeningResult {
  fitScore: number;
  verdict: string;
  summary: string;
  strengths: string; // JSON string
  weaknesses: string; // JSON string
  questions: string; // JSON string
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

interface ApplicantDetailsDrawerProps {
  applicant: Applicant;
  jobTitle: string;
  onClose: () => void;
  onStatusUpdate: (applicantId: string, newStatus: string) => Promise<void>;
}

export default function ApplicantDetailsDrawer({
  applicant,
  jobTitle,
  onClose,
  onStatusUpdate,
}: ApplicantDetailsDrawerProps) {
  const [status, setStatus] = useState(applicant.status);
  const [isUpdating, setIsUpdating] = useState(false);

  const screening = applicant.screeningResult;
  
  // Safe JSON Parsing
  const getParsedList = (jsonStr: string | undefined): string[] => {
    if (!jsonStr) return [];
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('Failed to parse JSON field:', e);
      return [];
    }
  };

  const strengths = getParsedList(screening?.strengths);
  const weaknesses = getParsedList(screening?.weaknesses);
  const questions = getParsedList(screening?.questions);

  const handleStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await onStatusUpdate(applicant.id, status);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const getScoreClass = (score: number) => {
    if (score >= 80) return styles.strong;
    if (score >= 60) return styles.good;
    if (score >= 40) return styles.potential;
    return styles.not;
  };

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.drawerTitle}>
            <h2>{applicant.name}</h2>
            <p>Applied for: {jobTitle}</p>
          </div>
          <button className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        {/* Body */}
        <div className={styles.drawerBody}>
          {/* Candidate Info */}
          <div className={styles.drawerSection}>
            <div className={styles.sectionHeader}>Contact Information</div>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Email</span>
                <span className={styles.infoValue}>{applicant.email}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Phone</span>
                <span className={styles.infoValue}>{applicant.phone}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Applied On</span>
                <span className={styles.infoValue}>
                  {new Date(applicant.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Original Resume</span>
                <span className={styles.infoValue}>
                  <a 
                    href={applicant.resumeUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={styles.secondaryBtn}
                    style={{ display: 'inline-flex', padding: '6px 12px', fontSize: '12px', marginTop: '4px' }}
                  >
                    View PDF ↗
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* AI Result Card */}
          {screening ? (
            <>
              <div className={styles.drawerSection}>
                <div className={styles.sectionHeader}>AI Screening Result</div>
                <div className={styles.aiHeader}>
                  <div className={styles.aiScoreBanner}>
                    <div className={`${styles.aiScoreBig} ${getScoreClass(screening.fitScore)}`}>
                      {screening.fitScore}%
                    </div>
                    <div className={styles.aiVerdictLabel}>
                      <span className={styles.infoLabel}>AI Verdict</span>
                      <span className={styles.aiVerdictText}>{screening.verdict}</span>
                    </div>
                  </div>
                  <span className={`badge ${
                    screening.verdict === 'Strong Fit' ? 'badge-strong' :
                    screening.verdict === 'Good Fit' ? 'badge-good' :
                    screening.verdict === 'Potential Fit' ? 'badge-potential' : 'badge-not'
                  }`}>
                    {screening.verdict}
                  </span>
                </div>
              </div>

              {/* AI Summary */}
              <div className={styles.drawerSection}>
                <div className={styles.sectionHeader}>Match Summary</div>
                <p className={styles.aiSummaryText}>{screening.summary}</p>
              </div>

              {/* Strengths */}
              <div className={styles.drawerSection}>
                <div className={styles.sectionHeader}>Key Strengths</div>
                {strengths.length > 0 ? (
                  <ul className={`${styles.bulletList} ${styles.strengths}`}>
                    {strengths.map((str, idx) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.infoLabel}>No prominent strengths listed.</p>
                )}
              </div>

              {/* Weaknesses */}
              <div className={styles.drawerSection}>
                <div className={styles.sectionHeader}>Identified Skill Gaps / Gaps</div>
                {weaknesses.length > 0 ? (
                  <ul className={`${styles.bulletList} ${styles.weaknesses}`}>
                    {weaknesses.map((weak, idx) => (
                      <li key={idx}>{weak}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.infoLabel}>No prominent gaps detected.</p>
                )}
              </div>

              {/* Questions */}
              <div className={styles.drawerSection}>
                <div className={styles.sectionHeader}>Recommended Interview Questions</div>
                {questions.length > 0 ? (
                  <ul className={`${styles.bulletList} ${styles.questions}`}>
                    {questions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.infoLabel}>No specific questions recommended.</p>
                )}
              </div>
            </>
          ) : (
            <div className={styles.drawerSection}>
              <div className={styles.sectionHeader}>AI Screening Result</div>
              <p className={styles.aiSummaryText}>AI Screening result is not available for this applicant.</p>
            </div>
          )}

          {/* Raw Resume Text */}
          <div className={styles.drawerSection}>
            <div className={styles.sectionHeader}>Extracted Resume Text</div>
            <div className={styles.resumeTextContainer}>
              {applicant.resumeText}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className={styles.drawerFooter}>
          <form onSubmit={handleStatusChange} className={styles.statusForm}>
            <label htmlFor="status-select" style={{ margin: 0, whiteSpace: 'nowrap' }}>
              Update Status:
            </label>
            <select
              id="status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={styles.statusSelect}
            >
              <option value="Pending">Pending</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Contacted">Contacted</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button 
              type="submit" 
              className={styles.primaryBtn} 
              disabled={isUpdating || status === applicant.status}
              style={{ padding: '10px 16px' }}
            >
              {isUpdating ? 'Saving...' : 'Save'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
