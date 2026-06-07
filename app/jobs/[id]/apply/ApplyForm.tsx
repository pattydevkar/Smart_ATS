'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { submitApplication } from '../../../actions/applicant';
import styles from '@/app/applicant.module.css';

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
}

interface ApplyFormProps {
  job: Job;
}

export default function ApplyForm({ job }: ApplyFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [dragActive, setDragActive] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [activeStep, setActiveStep] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stepper descriptions
  const steps = [
    'Uploading candidate details & file...',
    'Parsing PDF text content...',
    'Running AI matching engine & score calculation...',
    'Finalizing screening report and ranking...',
  ];

  // Simulating loading steps while server does the heavy lifting
  useEffect(() => {
    let timer1: NodeJS.Timeout;
    let timer2: NodeJS.Timeout;
    let timer3: NodeJS.Timeout;

    if (submitState === 'submitting') {
      timer1 = setTimeout(() => {
        setActiveStep(1);
      }, 1000);

      timer2 = setTimeout(() => {
        setActiveStep(2);
      }, 2500);

      timer3 = setTimeout(() => {
        setActiveStep(3);
      }, 4500);
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [submitState]);

  // Drag handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Only PDF files are supported for resume upload.');
      setFile(null);
      return;
    }
    setError('');
    setFile(selectedFile);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !file) {
      setError('Please fill in all fields and upload your resume.');
      return;
    }

    setSubmitState('submitting');
    setActiveStep(0);
    setError('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('jobId', job.id);
      formData.append('resume', file);

      const response = await submitApplication(formData);

      if (response.success) {
        setSubmitState('success');
      } else {
        setError(response.error || 'Failed to submit application.');
        setSubmitState('error');
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred while processing your application.');
      setSubmitState('error');
    }
  };

  // Rendering States
  if (submitState === 'submitting') {
    return (
      <div className={`${styles.formPanel} glass-panel ${styles.loadingScreen}`}>
        <div className={styles.loaderSpinner}></div>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Processing Application</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Please wait while our system parses and evaluates your resume.
          </p>
        </div>
        
        {/* Stepper progress */}
        <div className={styles.stepper}>
          {steps.map((stepText, idx) => {
            let stepClass = '';
            if (activeStep === idx) stepClass = styles.stepActive;
            else if (activeStep > idx) stepClass = styles.stepDone;

            return (
              <div key={idx} className={`${styles.step} ${stepClass}`}>
                <div className={styles.stepIcon}>
                  {activeStep > idx ? '✓' : idx + 1}
                </div>
                <span>{stepText}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (submitState === 'success') {
    return (
      <div className={`${styles.formPanel} glass-panel ${styles.successScreen}`}>
        <div className={styles.successIcon}>✓</div>
        <h2>Application Submitted!</h2>
        <p>
          Thank you for applying for the <strong>{job.title}</strong> role. Your resume has been parsed and matches are compiled in our recruiter database.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          We will review your AI match report and contact you if your profile aligns with our needs.
        </p>
        <div style={{ marginTop: '16px' }}>
          <Link href="/" className={styles.applyBtn} style={{ display: 'inline-flex' }}>
            Back to Job Board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.formPanel} glass-panel`}>
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '6px' }}>Submit Your Application</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Complete the details below and upload your PDF resume.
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
          marginBottom: '8px'
        }}>
          ⚠️ {error}
          {submitState === 'error' && (
            <button 
              onClick={() => setSubmitState('idle')} 
              style={{ background: 'none', border: 'none', color: '#fff', marginLeft: '12px', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Try Again
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
            disabled={submitState !== 'idle'}
          />
        </div>

        <div>
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="johndoe@example.com"
            required
            disabled={submitState !== 'idle'}
          />
        </div>

        <div>
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            required
            disabled={submitState !== 'idle'}
          />
        </div>

        <div>
          <label>Upload Resume (PDF only)</label>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,application/pdf"
            style={{ display: 'none' }}
          />

          {!file ? (
            <div
              className={`${styles.uploadArea} ${dragActive ? styles.uploadAreaActive : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleUploadClick}
            >
              <div className={styles.uploadIcon}>📁</div>
              <div className={styles.uploadTitle}>Drag & Drop your resume here</div>
              <div className={styles.uploadDesc}>or click to browse files from your computer</div>
              <div className={styles.uploadDesc} style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                Accepts PDF format only (Max 5MB)
              </div>
            </div>
          ) : (
            <div className={styles.fileBadge}>
              <span style={{ fontSize: '20px' }}>📄</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: '600', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {(file.size / 1024 / 1024).toFixed(2)} MB &bull; PDF File
                </div>
              </div>
              <button 
                type="button" 
                onClick={handleRemoveFile} 
                className={styles.removeFile}
                title="Remove File"
              >
                &times;
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: '16px', display: 'flex', gap: '16px' }}>
          <Link href="/" className={styles.secondaryBtn} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            Cancel
          </Link>
          <button
            type="submit"
            className={styles.applyBtn}
            style={{ flex: 2 }}
            disabled={!file || !name || !email || !phone}
          >
            Submit Application & Screen Resume
          </button>
        </div>
      </form>
    </div>
  );
}
