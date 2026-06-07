const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up existing database records...');
  await prisma.screeningResult.deleteMany({});
  await prisma.applicant.deleteMany({});
  await prisma.job.deleteMany({});

  console.log('Seeding jobs...');
  const job1 = await prisma.job.create({
    data: {
      title: 'Senior Frontend Architect',
      department: 'Engineering',
      location: 'Bengaluru, India (Hybrid)',
      type: 'Full-time',
      description: 'We are seeking a Senior Frontend Architect to lead the design and implementation of our next-generation web platforms. You will establish frontend architectural patterns, optimize client performance, and mentor engineering teams.',
      requirements: 'React\nNext.js\nTypeScript\nCSS Modules\nPerformance Tuning\n5+ years of experience',
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: 'Data Science Lead',
      department: 'Data & AI',
      location: 'Remote (India)',
      type: 'Remote',
      description: 'Join us as a Data Science Lead to build production-grade machine learning models and integrate large language models (LLMs) into our core business flows.',
      requirements: 'Python\nPyTorch or TensorFlow\nSQL\nGenerative AI & LLMs\n6+ years of experience',
    },
  });

  const job3 = await prisma.job.create({
    data: {
      title: 'Technical Recruiter',
      department: 'Human Resources',
      location: 'Mumbai, India',
      type: 'Full-time',
      description: 'We are looking for a Technical Recruiter to source, screen, and close high-caliber engineering talent. You will partner with hiring managers to streamline pipelines.',
      requirements: 'Technical Sourcing\nApplicant Tracking Systems (ATS)\nInterviewing Cues\nEffective Communication\n3+ years of experience',
    },
  });

  console.log('Seeding applicants and AI screening results for "Senior Frontend Architect"...');
  
  // Applicant A: Strong Fit
  const applicantA = await prisma.applicant.create({
    data: {
      name: 'Alice Smith',
      email: 'alice.smith@example.com',
      phone: '+91 99999 88888',
      resumeText: 'ALICE SMITH\nfrontend-architect.com\n\nSUMMARY\nLead Frontend Architect with 7+ years of experience building high-scale responsive web applications. Expert in React, Next.js, and TypeScript. Passionate about component library design, performance tuning, and clean CSS modules.\n\nTECHNICAL SKILLS\n- React, Next.js, JavaScript (ES6+)\n- TypeScript, HTML5, CSS Modules, HSL variables\n- Performance tuning, Core Web Vitals optimization\n- Git, Webpack, CI/CD pipelines\n\nEXPERIENCE\n- Senior Frontend Lead @ TechCorp (2022 - Present)\n  Designed architectural foundations for Next.js app migration, boosting lighthouse scores by 20 points.\n- Software Engineer @ WebSoft (2019 - 2022)\n  Built reusable UI libraries using React and Vanilla CSS.',
      resumeUrl: '#',
      jobId: job1.id,
      status: 'Shortlisted',
    },
  });

  await prisma.screeningResult.create({
    data: {
      applicantId: applicantA.id,
      fitScore: 94,
      verdict: 'Strong Fit',
      summary: 'Alice is an exceptional candidate for the Senior Frontend Architect position. She possesses 7 years of experience, exceeding the required 5 years, and demonstrates expert skills in React, Next.js, TypeScript, and CSS Modules. Her experience leading a Next.js migration makes her a direct match.',
      strengths: JSON.stringify([
        '7+ years of frontend experience (surpasses the 5-year requirement)',
        'Deep expertise in React, Next.js, and TypeScript',
        'Proven history of improving web performance and Lighthouse scores',
        'Strong alignment with styling preferences (CSS Modules)',
      ]),
      weaknesses: JSON.stringify([
        'No direct mention of backend integrations, though not strictly required.',
      ]),
      questions: JSON.stringify([
        'Could you elaborate on the Next.js migration at TechCorp and how you optimized Core Web Vitals?',
        'How do you manage state and styling consistency across micro-frontends?',
      ]),
    },
  });

  // Applicant B: Good Fit
  const applicantB = await prisma.applicant.create({
    data: {
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      phone: '+91 88888 77777',
      resumeText: 'BOB JOHNSON\nlinkedin.com/in/bobjohnson\n\nSUMMARY\nReact Developer with 3 years of experience. Skilled in HTML, CSS, JavaScript, and building interactive web features. Eager to expand skills into Next.js and TypeScript.\n\nSKILLS\n- React, JavaScript (ES6)\n- HTML5, CSS, Flexbox\n- Git, npm, REST APIs\n\nEXPERIENCE\n- Web Developer @ AppGarage (2023 - Present)\n  Maintained react dashboards and resolved layout issues.\n- Junior Dev @ Freelance (2022 - 2023)\n  Created responsive static landing pages for clients.',
      resumeUrl: '#',
      jobId: job1.id,
      status: 'Pending',
    },
  });

  await prisma.screeningResult.create({
    data: {
      applicantId: applicantB.id,
      fitScore: 62,
      verdict: 'Good Fit',
      summary: 'Bob is a solid React developer with good fundamental skills. However, he only has 3 years of experience (compared to the requested 5 years) and lacks direct professional experience with Next.js and TypeScript. He is a high-potential candidate who would require mentorship.',
      strengths: JSON.stringify([
        'Good command of core React and JavaScript',
        'Hands-on experience building responsive layouts',
        'Active portfolio showcasing interactive UI widgets',
      ]),
      weaknesses: JSON.stringify([
        'Lacks TypeScript and Next.js listed in professional experience',
        'Has 3 years of experience, falling short of the 5-year requirement',
      ]),
      questions: JSON.stringify([
        'Are you familiar with Next.js App Router conventions, and have you built any side projects with it?',
        'How do you handle type safety in your JavaScript projects?',
      ]),
    },
  });

  // Applicant C: Not a Fit
  const applicantC = await prisma.applicant.create({
    data: {
      name: 'Charlie Brown',
      email: 'charlie.brown@example.com',
      phone: '+91 77777 66666',
      resumeText: 'CHARLIE BROWN\ncharlie-python.io\n\nSUMMARY\nPython Developer with 4 years of experience specializing in backend engineering, Django API development, and SQL database optimization.\n\nSKILLS\n- Python, Django, Flask\n- PostgreSQL, MySQL, Redis\n- Docker, AWS (S3/EC2)\n- REST API Design\n\nEXPERIENCE\n- Backend Engineer @ CloudBase (2021 - Present)\n  Designed APIs serving 50k+ daily users. Optimized query latency by 35%.\n- Django Dev @ SysCore (2020 - 2021)\n  Managed database tables and implemented authentication.',
      resumeUrl: '#',
      jobId: job1.id,
      status: 'Rejected',
    },
  });

  await prisma.screeningResult.create({
    data: {
      applicantId: applicantC.id,
      fitScore: 18,
      verdict: 'Not a Fit',
      summary: 'Charlie is a backend-focused Python engineer. He has no experience in React, Next.js, TypeScript, or frontend styling, which are crucial for this Frontend Architect role. He is not qualified for this particular opening.',
      strengths: JSON.stringify([
        'Strong backend API and SQL database skills',
        'Experience containerizing applications with Docker',
      ]),
      weaknesses: JSON.stringify([
        'Lacks all required frontend skills (React, Next.js, TS, CSS modules)',
        'Career profile does not align with a frontend design leadership role',
      ]),
      questions: JSON.stringify([
        'What motivates your transition towards frontend architecture, given your backend database background?',
      ]),
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
