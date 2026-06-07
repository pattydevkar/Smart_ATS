'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export interface CreateJobInput {
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string;
}

export async function createJob(input: CreateJobInput) {
  try {
    const job = await prisma.job.create({
      data: {
        title: input.title,
        department: input.department,
        location: input.location,
        type: input.type,
        description: input.description,
        requirements: input.requirements,
      },
    });
    
    revalidatePath('/recruiter');
    revalidatePath('/');
    return { success: true, job };
  } catch (error) {
    console.error('Error creating job:', error);
    return { success: false, error: 'Failed to create job opening' };
  }
}

export async function getJobs() {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        _count: {
          select: { applicants: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, jobs };
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return { success: false, error: 'Failed to retrieve jobs' };
  }
}

export async function getJobById(id: string) {
  try {
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        applicants: {
          include: {
            screeningResult: true,
          },
          orderBy: {
            screeningResult: {
              fitScore: 'desc',
            },
          },
        },
      },
    });

    if (!job) {
      return { success: false, error: 'Job not found' };
    }

    return { success: true, job };
  } catch (error) {
    console.error('Error fetching job details:', error);
    return { success: false, error: 'Failed to retrieve job details' };
  }
}

export async function deleteJob(id: string) {
  try {
    await prisma.job.delete({
      where: { id },
    });
    
    revalidatePath('/recruiter');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error deleting job:', error);
    return { success: false, error: 'Failed to delete job' };
  }
}
