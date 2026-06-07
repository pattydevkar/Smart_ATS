'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './Tutorial.module.css';

/* ── Tour Step Definitions ─────────────────────────────────────── */
interface TourStep {
  id: string;           // data-tour-id of the target element (empty = full-screen card)
  title: string;
  description: string;
  icon: string;
  tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right';
  navigateTo?: string;  // navigate before showing this step
  isFullscreen?: boolean; // render as a centered card instead of spotlight
}

const TOUR_STEPS: TourStep[] = [
  {
    id: '',
    title: 'Welcome to SmartATS! 👋',
    description:
      "Let's take a quick 60-second tour so you know exactly where everything is. We'll walk through the key features step by step.",
    icon: '🚀',
    isFullscreen: true,
    navigateTo: '/',
  },
  {
    id: 'tour-nav-jobs',
    title: 'Explore Jobs',
    description:
      'This link takes you to the Candidate Job Board — where applicants can browse and search for open positions.',
    icon: '💼',
    tooltipPlacement: 'bottom',
  },
  {
    id: 'tour-nav-dashboard',
    title: 'Recruiter Dashboard',
    description:
      "Click 'Dashboard' to enter the Recruiter Workspace where you can manage job listings and review all applicants.",
    icon: '📊',
    tooltipPlacement: 'bottom',
  },
  {
    id: 'tour-recruiter-portal-btn',
    title: 'Recruiter Portal Button',
    description:
      "This glowing button switches between the Candidate view and the Recruiter Portal. Recruiters click here to access their workspace.",
    icon: '⚡',
    tooltipPlacement: 'bottom',
  },
  {
    id: 'tour-search-bar',
    title: 'Job Search Bar',
    description:
      'Type any keyword — job title, skill, or technology — to instantly filter the job listings. Use the department dropdown to narrow further.',
    icon: '🔍',
    tooltipPlacement: 'top',
    navigateTo: '/',
  },
  {
    id: 'tour-first-job-card',
    title: 'Job Card',
    description:
      'Each card shows the job title, department, location, and type. Read the description to see if the role fits you.',
    icon: '📋',
    tooltipPlacement: 'top',
  },
  {
    id: 'tour-apply-btn',
    title: '"Apply Now" Button',
    description:
      'Click this button to open the application form. Fill in your name, email, phone number, and upload your PDF resume for AI screening.',
    icon: '✅',
    tooltipPlacement: 'top',
  },
  {
    id: 'tour-post-new-job',
    title: 'Post a New Job',
    description:
      "Recruiters: click '+ Post New Job' to create a new job listing. Add title, department, location, requirements, and description.",
    icon: '➕',
    tooltipPlacement: 'bottom',
    navigateTo: '/recruiter',
  },
  {
    id: 'tour-view-candidates',
    title: 'View Candidates',
    description:
      "Click 'View Candidates →' on any job to see all applicants ranked by their AI Fit Score. Expand each candidate to see strengths, gaps, and interview questions.",
    icon: '👥',
    tooltipPlacement: 'left',
  },
  {
    id: 'tour-chatbot-trigger',
    title: 'SmartBot — AI Assistant',
    description:
      "Stuck? Click this button anytime to chat with SmartBot — our AI assistant that can answer any question about how to use SmartATS.",
    icon: '🤖',
    tooltipPlacement: 'top',
    navigateTo: '/',
  },
  {
    id: '',
    title: "You're All Set! 🎉",
    description: "You've completed the SmartATS tour. You can replay this tour anytime by clicking the '?' button in the header.",
    icon: '🎉',
    isFullscreen: true,
  },
];

/* ── Spotlight Geometry ─────────────────────────────────────────── */
interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PADDING = 10;

function getSpotRect(element: Element): SpotRect {
  const r = element.getBoundingClientRect();
  return {
    top: r.top - PADDING,
    left: r.left - PADDING,
    width: r.width + PADDING * 2,
    height: r.height + PADDING * 2,
  };
}

/* ── Tooltip Positioning ──────────────────────────────────────────── */
function computeTooltipStyle(
  spot: SpotRect,
  placement: TourStep['tooltipPlacement'],
  tooltipWidth = 300
): React.CSSProperties {
  const gap = 18;
  const vh = window.innerHeight;
  const vw = window.innerWidth;

  switch (placement) {
    case 'bottom':
      return {
        top: spot.top + spot.height + gap,
        left: Math.min(Math.max(spot.left, 12), vw - tooltipWidth - 12),
      };
    case 'top':
      return {
        top: Math.max(spot.top - 200 - gap, 12),
        left: Math.min(Math.max(spot.left, 12), vw - tooltipWidth - 12),
      };
    case 'left':
      return {
        top: Math.min(Math.max(spot.top, 12), vh - 240),
        left: Math.max(spot.left - tooltipWidth - gap, 12),
      };
    case 'right':
    default:
      return {
        top: Math.min(Math.max(spot.top, 12), vh - 240),
        left: Math.min(spot.left + spot.width + gap, vw - tooltipWidth - 12),
      };
  }
}

/* ── Main Component ─────────────────────────────────────────────── */
const STORAGE_KEY = 'smartats_tour_seen_v1';

export default function Tutorial() {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotRect, setSpotRect] = useState<SpotRect | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const animFrameRef = useRef<number | null>(null);

  // Auto-start for first-time visitors
  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      // Slight delay so the page has time to render
      const t = setTimeout(() => setActive(true), 800);
      return () => clearTimeout(t);
    }
  }, []);

  // Expose startTour on the window so Header can trigger it
  useEffect(() => {
    (window as Window & typeof globalThis & { startSmartATSTour?: () => void }).startSmartATSTour = () => {
      setStepIndex(0);
      setActive(true);
    };
    return () => {
      delete (window as Window & typeof globalThis & { startSmartATSTour?: () => void }).startSmartATSTour;
    };
  }, []);

  const currentStep = TOUR_STEPS[stepIndex];

  /* Navigate + find target element, update spotlight */
  const updateSpotlight = useCallback(() => {
    if (!currentStep || currentStep.isFullscreen || !currentStep.id) {
      setSpotRect(null);
      return;
    }

    const el = document.querySelector(`[data-tour-id="${currentStep.id}"]`);
    if (!el) {
      setSpotRect(null);
      return;
    }

    const rect = getSpotRect(el);
    setSpotRect(rect);

    const tooltipPos = computeTooltipStyle(rect, currentStep.tooltipPlacement ?? 'bottom');
    setTooltipStyle(tooltipPos);

    // Scroll element into view
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [currentStep]);

  /* Handle step change: navigate if needed, then spotlight */
  useEffect(() => {
    if (!active) return;

    const step = TOUR_STEPS[stepIndex];
    if (!step) return;

    if (step.navigateTo) {
      router.push(step.navigateTo);
      // Wait for navigation + paint
      const t = setTimeout(updateSpotlight, 600);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(updateSpotlight, 200);
      return () => clearTimeout(t);
    }
  }, [active, stepIndex, router, updateSpotlight]);

  /* Keep spotlight in sync on scroll/resize */
  useEffect(() => {
    if (!active || currentStep?.isFullscreen) return;

    const onUpdate = () => updateSpotlight();
    window.addEventListener('scroll', onUpdate, { passive: true });
    window.addEventListener('resize', onUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', onUpdate);
      window.removeEventListener('resize', onUpdate);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [active, currentStep, updateSpotlight]);

  const handleNext = () => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      closeTour();
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  const closeTour = () => {
    setActive(false);
    localStorage.setItem(STORAGE_KEY, '1');
  };

  if (!active || !currentStep) return null;

  /* ── FULLSCREEN CARD (welcome / completion) ── */
  if (currentStep.isFullscreen) {
    const isLast = stepIndex === TOUR_STEPS.length - 1;
    return (
      <div className={styles.overlay} onClick={closeTour}>
        <div className={styles.centeredCard}>
          <div className={styles.welcomeCard} onClick={(e) => e.stopPropagation()}>
            {isLast ? (
              <>
                <span className={styles.completionEmoji}>🎉</span>
                <div className={styles.completionTitle}>You&apos;re All Set!</div>
                <p className={styles.completionSubtitle}>
                  You&apos;ve completed the SmartATS tour. Here&apos;s a quick recap of what you can do:
                </p>
                <div className={styles.completionTips}>
                  <h4>Quick Reference</h4>
                  <ul>
                    <li>Search &amp; apply for jobs from the Candidate Portal</li>
                    <li>Recruiters post jobs via the Recruiter Portal</li>
                    <li>AI automatically scores resumes on submission</li>
                    <li>Use SmartBot (💬) for instant help anytime</li>
                    <li>Click ? in the header to replay this tour</li>
                  </ul>
                </div>
                <div className={styles.welcomeActions}>
                  <button className={styles.btnPrimary} onClick={closeTour}>
                    🚀 Get Started!
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className={styles.welcomeEmoji}>{currentStep.icon}</span>
                <div className={styles.welcomeTitle}>{currentStep.title}</div>
                <p className={styles.welcomeSubtitle}>{currentStep.description}</p>
                <div className={styles.welcomeActions}>
                  <button className={styles.btnPrimary} onClick={handleNext}>
                    Start the Tour →
                  </button>
                  <button className={styles.btnSkip} onClick={closeTour} style={{ margin: '0 auto' }}>
                    Skip Tour
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ── SPOTLIGHT + TOOLTIP ── */
  const totalSpotSteps = TOUR_STEPS.filter((s) => !s.isFullscreen).length;
  const spotStepIndex = TOUR_STEPS.slice(0, stepIndex + 1).filter((s) => !s.isFullscreen).length;

  const arrowClass =
    currentStep.tooltipPlacement === 'top'
      ? styles.arrowBottom
      : currentStep.tooltipPlacement === 'left'
      ? styles.arrowRight
      : currentStep.tooltipPlacement === 'right'
      ? styles.arrowLeft
      : styles.arrowTop;

  return (
    <>
      {/* Dark overlay */}
      <div className={styles.overlay} onClick={closeTour} />

      {/* Spotlight cutout */}
      {spotRect && (
        <div
          className={styles.spotlight}
          style={{
            top: spotRect.top,
            left: spotRect.left,
            width: spotRect.width,
            height: spotRect.height,
          }}
        />
      )}

      {/* Floating tooltip */}
      <div className={`${styles.tooltip} ${arrowClass}`} style={tooltipStyle}>
        {/* Step badge */}
        <div className={styles.stepBadge}>
          <span className={styles.stepIcon}>{currentStep.icon}</span>
          Step {spotStepIndex} of {totalSpotSteps}
        </div>

        {/* Title & description */}
        <div className={styles.tooltipTitle}>{currentStep.title}</div>
        <p className={styles.tooltipDesc}>{currentStep.description}</p>

        {/* Progress dots */}
        <div className={styles.progressDots}>
          {TOUR_STEPS.map((s, i) =>
            s.isFullscreen ? null : (
              <div
                key={i}
                className={`${styles.dot} ${i === stepIndex ? styles.dotActive : i < stepIndex ? styles.dotDone : ''}`}
              />
            )
          )}
        </div>

        {/* Action buttons */}
        <div className={styles.tooltipActions}>
          {stepIndex > 1 && (
            <button className={styles.btnSecondary} onClick={handlePrev}>
              ← Back
            </button>
          )}
          <button className={styles.btnPrimary} onClick={handleNext}>
            {stepIndex === TOUR_STEPS.length - 2 ? 'Finish ✓' : 'Next →'}
          </button>
          <button className={styles.btnSkip} onClick={closeTour}>
            Skip
          </button>
        </div>
      </div>
    </>
  );
}
