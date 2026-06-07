const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 60, bottom: 60, left: 55, right: 55 },
  info: {
    Title: 'Smart ATS - Project Explanation Guide',
    Author: 'Prathamesh',
    Subject: 'Applicant Tracking System - Technical Overview',
  },
});

const outputPath = path.join(__dirname, 'Smart_ATS_Project_Guide.pdf');
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// ─── Color Palette ───
const COLORS = {
  primary: '#6C63FF',
  primaryDark: '#4B44C9',
  secondary: '#00D2FF',
  dark: '#1A1A2E',
  darkGray: '#2D2D44',
  mediumGray: '#555577',
  lightGray: '#E8E8F0',
  white: '#FFFFFF',
  accent: '#FF6B6B',
  success: '#00C896',
  warning: '#FFB347',
  bg: '#F4F4FB',
};

// ─── Helper Functions ───
function drawGradientRect(x, y, w, h, color1, color2) {
  // Simulate gradient with layered rects
  doc.save();
  doc.roundedRect(x, y, w, h, 8).fill(color1);
  doc.restore();
}

function sectionTitle(text, emoji) {
  doc.moveDown(0.8);
  const y = doc.y;

  // Accent bar
  doc.save();
  doc.roundedRect(doc.x - 5, y - 2, 4, 22, 2).fill(COLORS.primary);
  doc.restore();

  doc
    .font('Helvetica-Bold')
    .fontSize(16)
    .fillColor(COLORS.dark)
    .text(`${emoji}  ${text}`, doc.x + 8, y);

  // Underline
  doc.moveDown(0.3);
  doc
    .moveTo(55, doc.y)
    .lineTo(540, doc.y)
    .strokeColor(COLORS.lightGray)
    .lineWidth(1)
    .stroke();
  doc.moveDown(0.5);
}

function bodyText(text) {
  doc.font('Helvetica').fontSize(10.5).fillColor(COLORS.mediumGray).text(text, {
    lineGap: 4,
    align: 'justify',
  });
}

function quotedBlock(text) {
  const x = doc.x;
  const y = doc.y;
  const textWidth = 440;

  doc.save();
  // Background
  doc.roundedRect(x, y, textWidth + 30, 0, 6); // placeholder, will draw after measuring

  const textHeight = doc.heightOfString(text, {
    width: textWidth,
    lineGap: 3,
  });

  doc
    .roundedRect(x, y, textWidth + 30, textHeight + 16, 6)
    .fill('#F0EEFF');

  // Left accent bar
  doc.roundedRect(x, y, 4, textHeight + 16, 2).fill(COLORS.primary);

  doc.restore();

  doc
    .font('Helvetica-Oblique')
    .fontSize(10.5)
    .fillColor(COLORS.primaryDark)
    .text(text, x + 14, y + 8, { width: textWidth, lineGap: 3 });

  doc.moveDown(0.6);
}

function bulletPoint(text, indent = 0) {
  const x = 70 + indent;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.primary)
    .text('●', x, doc.y, { continued: true });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.mediumGray)
    .text(`  ${text}`, { lineGap: 3 });
  doc.moveDown(0.15);
}

function boldBullet(label, description, indent = 0) {
  const x = 70 + indent;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.primary)
    .text('●', x, doc.y, { continued: true });
  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor(COLORS.dark)
    .text(`  ${label}`, { continued: true });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.mediumGray)
    .text(` — ${description}`, { lineGap: 3 });
  doc.moveDown(0.15);
}

function drawTable(headers, rows) {
  const startX = 60;
  const colWidths = [120, 140, 220];
  const rowHeight = 28;
  let y = doc.y;

  // Check if table fits on page
  const totalHeight = (rows.length + 1) * rowHeight + 10;
  if (y + totalHeight > 740) {
    doc.addPage();
    y = doc.y;
  }

  // Header row
  doc.save();
  doc.rect(startX, y, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill(COLORS.primary);
  doc.restore();

  let xPos = startX;
  headers.forEach((header, i) => {
    doc
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .fillColor(COLORS.white)
      .text(header, xPos + 8, y + 8, { width: colWidths[i] - 16 });
    xPos += colWidths[i];
  });
  y += rowHeight;

  // Data rows
  rows.forEach((row, rowIndex) => {
    const bgColor = rowIndex % 2 === 0 ? '#F8F8FD' : COLORS.white;
    doc.save();
    doc.rect(startX, y, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill(bgColor);
    doc.restore();

    xPos = startX;
    row.forEach((cell, i) => {
      doc
        .font(i === 0 ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(9)
        .fillColor(i === 0 ? COLORS.dark : COLORS.mediumGray)
        .text(cell, xPos + 8, y + 8, { width: colWidths[i] - 16 });
      xPos += colWidths[i];
    });
    y += rowHeight;
  });

  // Border
  doc.save();
  doc
    .rect(startX, doc.y, colWidths.reduce((a, b) => a + b, 0), y - doc.y)
    .strokeColor(COLORS.lightGray)
    .lineWidth(0.5);
  doc.restore();

  doc.y = y + 10;
}

function stepBlock(number, title, route, description) {
  const y = doc.y;

  if (y > 680) {
    doc.addPage();
  }

  // Step number circle
  doc.save();
  doc.circle(75, doc.y + 10, 12).fill(COLORS.primary);
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(COLORS.white)
    .text(number.toString(), 69, doc.y + 5, { width: 12, align: 'center' });
  doc.restore();

  // Title + route
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(COLORS.dark)
    .text(title, 95, doc.y + 3, { continued: true });
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(COLORS.primary)
    .text(`  (${route})`, { continued: false });

  doc.moveDown(0.2);

  // Description as quoted block
  const qx = 95;
  const qw = 420;
  const qh = doc.heightOfString(description, { width: qw - 20, lineGap: 3 });

  doc.save();
  doc.roundedRect(qx, doc.y, qw, qh + 14, 5).fill('#F0EEFF');
  doc.roundedRect(qx, doc.y, 3, qh + 14, 1.5).fill(COLORS.primary);
  doc.restore();

  doc
    .font('Helvetica-Oblique')
    .fontSize(9.5)
    .fillColor(COLORS.primaryDark)
    .text(description, qx + 12, doc.y + 7, { width: qw - 20, lineGap: 3 });

  doc.moveDown(0.8);
}

// ═══════════════════════════════════════
//  PAGE 1 — COVER / TITLE PAGE
// ═══════════════════════════════════════

// Top banner
doc.save();
doc.rect(0, 0, 595, 250).fill(COLORS.dark);

// Decorative circles
doc.circle(500, 40, 80).fill('#2A2A4A');
doc.circle(80, 200, 60).fill('#2A2A4A');
doc.circle(450, 200, 40).fill('#25254A');
doc.restore();

// Title
doc
  .font('Helvetica-Bold')
  .fontSize(36)
  .fillColor(COLORS.white)
  .text('Smart ATS', 55, 70, { align: 'left' });

doc
  .font('Helvetica')
  .fontSize(14)
  .fillColor(COLORS.secondary)
  .text('Applicant Tracking System', 55, 115, { align: 'left' });

doc
  .font('Helvetica')
  .fontSize(11)
  .fillColor('#9999BB')
  .text('AI-Powered Resume Screening Platform', 55, 140);

// Subtitle bar
doc
  .font('Helvetica')
  .fontSize(10)
  .fillColor('#7777AA')
  .text('Project Explanation & Technical Guide', 55, 175);

doc
  .font('Helvetica')
  .fontSize(10)
  .fillColor('#7777AA')
  .text(`Prepared by: Prathamesh  |  Date: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, 55, 195);

// Divider line
doc.moveTo(55, 270).lineTo(540, 270).strokeColor(COLORS.lightGray).lineWidth(1).stroke();

doc.y = 290;

// ─── Elevator Pitch ───
sectionTitle('Elevator Pitch', '🎯');
quotedBlock(
  'I built a Smart ATS — an Applicant Tracking System that automates the hiring screening process. Recruiters can post jobs, candidates can apply with their resumes, and the system uses AI (Google Gemini) to automatically screen and rank applicants based on how well their resume matches the job requirements. It eliminates hours of manual resume reading.'
);

// ─── Problem Statement ───
doc.moveDown(0.3);
sectionTitle('Problem Statement', '📌');
bodyText(
  'Modern recruiters are overwhelmed with applications. They spend too much time manually reading resumes to figure out who is actually qualified for a job. This project solves that by automating the screening process using AI, saving recruiters significant time while ensuring qualified candidates are not overlooked.'
);

// ─── Tech Stack ───
doc.moveDown(0.5);
sectionTitle('Technology Stack', '🏗️');

drawTable(
  ['Layer', 'Technology', 'Why I Chose It'],
  [
    ['Frontend', 'Next.js 16 (App Router)', 'Server-side rendering, fast page loads, built-in file-based routing'],
    ['Backend', 'Server Actions', 'Type-safe server mutations without separate API routes'],
    ['Database', 'SQLite + Prisma ORM', 'Lightweight, zero-config, ideal for POC, easily swappable'],
    ['AI Engine', 'Google Gemini API', 'Analyzes resumes vs job descriptions, returns fit scores'],
    ['Styling', 'CSS Modules + Glassmorphism', 'Scoped styles, premium modern UI aesthetic'],
    ['Language', 'TypeScript', 'Type safety, better developer experience, fewer bugs'],
  ]
);

// ═══════════════════════════════════════
//  PAGE 2 — WORKFLOW + DECISIONS
// ═══════════════════════════════════════
doc.addPage();

sectionTitle('4-Step Application Workflow', '📋');

stepBlock(
  1,
  'Recruiter Portal',
  '/recruiter',
  'The recruiter logs in and sees a dashboard with stats — total jobs, total applicants, and average AI match score. They can create new job postings with title, description, requirements, department, and location.'
);

stepBlock(
  2,
  'Applicant Portal',
  '/jobs',
  'Candidates browse all open positions with a search bar. They click on a job, fill out their details (name, email, phone), and upload their PDF resume.'
);

stepBlock(
  3,
  'AI-Powered Screening',
  'automatic',
  'When a candidate submits, the system extracts text from the PDF, sends it to Google Gemini along with the job description, and gets back a fit score (0-100), key skills matched, experience summary, and a recommendation. A keyword-based fallback activates if the AI is unavailable.'
);

stepBlock(
  4,
  'Recruiter Review',
  '/recruiter/jobs/[id]',
  'The recruiter goes back to their dashboard and sees all applicants ranked by AI score. They can click on any candidate to see the full AI analysis — matched skills, gaps, strengths, and the recommendation.'
);

// ─── Technical Decisions ───
sectionTitle('Key Technical Decisions', '💡');

const decisions = [
  [
    'Why Next.js App Router?',
    'It gives Server Components for fast initial loads, Server Actions for type-safe data mutations, and file-based routing — all in one framework.',
  ],
  [
    'Why SQLite instead of PostgreSQL?',
    'For a POC, SQLite is zero-config and runs everywhere. Prisma makes it trivial to swap to PostgreSQL for production.',
  ],
  [
    'Why Server Actions instead of REST APIs?',
    "They're co-located with the UI, fully type-safe, and reduce boilerplate. No need for a separate API layer.",
  ],
  [
    'Why a keyword fallback for AI?',
    'Real-world resilience. If the Gemini API is down or rate-limited, the system still works using keyword matching. Shows thinking about edge cases.',
  ],
  [
    'Why CSS Modules + Glassmorphism?',
    'Scoped styles prevent leaks between components, and the glassmorphism design gives a premium, modern feel.',
  ],
];

decisions.forEach(([q, a]) => {
  if (doc.y > 680) doc.addPage();
  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor(COLORS.dark)
    .text(`"${q}"`, 70);
  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor(COLORS.mediumGray)
    .text(a, 80, doc.y + 2, { lineGap: 3, width: 430 });
  doc.moveDown(0.6);
});

// ═══════════════════════════════════════
//  PAGE 3 — HIGHLIGHTS + FUTURE
// ═══════════════════════════════════════
doc.addPage();

sectionTitle('Impressive Highlights', '🔥');
doc.moveDown(0.2);

const highlights = [
  ['End-to-end working product', 'Not just a mockup — it actually screens resumes with AI in real-time'],
  ['Transactional database writes', 'Applicant + screening result are saved atomically, ensuring data consistency'],
  ['PDF text extraction', 'Real resume text extraction from uploaded PDFs, not just file storage'],
  ['Graceful degradation', 'AI keyword fallback ensures the system never breaks even if the API is down'],
  ['Production-ready build', 'npm run build passes with 0 errors and 0 warnings'],
  ['Clean architecture', 'Server/Client component separation, Prisma ORM, modular and maintainable code'],
];

highlights.forEach(([label, desc]) => {
  boldBullet(label, desc);
});

// ─── Data Flow ───
doc.moveDown(0.5);
sectionTitle('Data Flow Architecture', '⚙️');

const flowSteps = [
  'Candidate opens job listing and fills in application form',
  'PDF resume is uploaded and text is extracted server-side',
  'Extracted text + job description sent to Google Gemini API',
  'AI returns: fit score, matched skills, experience summary, recommendation',
  'Applicant record + screening result saved to database in a single transaction',
  'Recruiter dashboard auto-refreshes to show ranked candidates',
];

flowSteps.forEach((step, i) => {
  if (doc.y > 710) doc.addPage();
  const y = doc.y;

  // Step number
  doc.save();
  doc.roundedRect(70, y, 22, 18, 4).fill(i === 2 || i === 3 ? COLORS.primary : COLORS.darkGray);
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor(COLORS.white)
    .text((i + 1).toString(), 75, y + 4, { width: 12, align: 'center' });
  doc.restore();

  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.dark)
    .text(step, 100, y + 3, { width: 420 });

  // Connector arrow
  if (i < flowSteps.length - 1) {
    doc
      .moveTo(81, y + 20)
      .lineTo(81, y + 30)
      .strokeColor(COLORS.lightGray)
      .lineWidth(1.5)
      .stroke();
  }

  doc.y = y + 32;
});

// ─── Future Improvements ───
doc.moveDown(0.8);
sectionTitle('Future Improvements', '🚀');

quotedBlock(
  'For production, I would add authentication (NextAuth.js), swap SQLite for PostgreSQL, add email notifications to candidates, implement batch resume processing, and deploy on Vercel with edge functions for global performance.'
);

doc.moveDown(0.3);

const improvements = [
  ['Authentication', 'NextAuth.js with role-based access (recruiter vs candidate)'],
  ['Database upgrade', 'PostgreSQL for production scalability and concurrent access'],
  ['Email notifications', 'Automated emails to candidates on application status changes'],
  ['Batch processing', 'Upload multiple resumes at once for bulk screening'],
  ['Deployment', 'Vercel with edge functions for global low-latency performance'],
  ['Analytics dashboard', 'Hiring funnel metrics, time-to-fill, source tracking'],
];

improvements.forEach(([label, desc]) => {
  if (doc.y > 720) doc.addPage();
  boldBullet(label, desc);
});

// ─── Footer on last page ───
doc.moveDown(1.5);
doc.moveTo(55, doc.y).lineTo(540, doc.y).strokeColor(COLORS.lightGray).lineWidth(0.5).stroke();
doc.moveDown(0.5);
doc
  .font('Helvetica')
  .fontSize(8.5)
  .fillColor('#9999AA')
  .text('Smart ATS — Applicant Tracking System  |  Built with Next.js, Prisma, Google Gemini AI', {
    align: 'center',
  });

// ─── Finalize ───
doc.end();

stream.on('finish', () => {
  console.log(`✅ PDF generated successfully: ${outputPath}`);
});
