'use server';

import { prisma } from '@/lib/db';
import { extractTextFromPdf } from '@/lib/pdf';
import { screenResume } from '@/lib/gemini';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { revalidatePath } from 'next/cache';

export async function submitApplication(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const jobId = formData.get('jobId') as string;
    const file = formData.get('resume') as File;

    if (!name || !email || !phone || !jobId || !file) {
      return { success: false, error: 'All fields are required' };
    }

    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      return { success: false, error: 'Only PDF resume files are supported at this time.' };
    }

    // Step 1: Find the job details
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return { success: false, error: 'Selected job opening does not exist.' };
    }

    const applicantId = crypto.randomUUID();

    // Step 2: Save the PDF resume locally
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileName = `${applicantId}.pdf`;
    const filePath = path.join(uploadDir, fileName);
    
    await fs.writeFile(filePath, buffer);
    const resumeUrl = `/uploads/${fileName}`;

    // Step 3: Extract text from PDF
    let resumeText = '';
    try {
      resumeText = await extractTextFromPdf(buffer);
    } catch (parseError: any) {
      // Clean up file if parsing fails
      try { await fs.unlink(filePath); } catch {}
      return { success: false, error: parseError.message || 'Failed to parse resume text.' };
    }

    if (!resumeText.trim()) {
      try { await fs.unlink(filePath); } catch {}
      return { success: false, error: 'The PDF resume appears to be empty or contains scanned images with no readable text.' };
    }

    // Step 4: Call AI Resume screening
    const aiAnalysis = await screenResume(
      job.title,
      job.description,
      job.requirements,
      resumeText
    );

    // Step 5: Save Applicant and AI Results in a transaction
    const applicant = await prisma.$transaction(async (tx) => {
      const newApplicant = await tx.applicant.create({
        data: {
          id: applicantId,
          name,
          email,
          phone,
          resumeText,
          resumeUrl,
          jobId,
          status: 'Pending',
        },
      });

      await tx.screeningResult.create({
        data: {
          applicantId: newApplicant.id,
          fitScore: aiAnalysis.fitScore,
          verdict: aiAnalysis.verdict,
          summary: aiAnalysis.summary,
          strengths: JSON.stringify(aiAnalysis.strengths),
          weaknesses: JSON.stringify(aiAnalysis.weaknesses),
          questions: JSON.stringify(aiAnalysis.questions),
        },
      });

      return newApplicant;
    });

    revalidatePath(`/recruiter/jobs/${jobId}`);
    revalidatePath('/recruiter');
    return { success: true, applicantId: applicant.id };
  } catch (error: any) {
    console.error('Error submitting application:', error);
    return { success: false, error: error.message || 'An unexpected error occurred during submission.' };
  }
}

export async function updateApplicantStatus(applicantId: string, status: string, jobId: string) {
  try {
    const updatedApplicant = await prisma.applicant.update({
      where: { id: applicantId },
      data: { status },
    });

    revalidatePath(`/recruiter/jobs/${jobId}`);
    return { success: true, applicant: updatedApplicant };
  } catch (error) {
    console.error('Error updating applicant status:', error);
    return { success: false, error: 'Failed to update applicant status' };
  }
}

export async function getApplicantsByJobId(jobId: string) {
  try {
    const applicants = await prisma.applicant.findMany({
      where: { jobId },
      include: {
        screeningResult: true,
      },
      orderBy: {
        screeningResult: {
          fitScore: 'desc',
        },
      },
    });
    return { success: true, applicants };
  } catch (error) {
    console.error('Error fetching applicants:', error);
    return { success: false, error: 'Failed to retrieve applicants' };
  }
}
