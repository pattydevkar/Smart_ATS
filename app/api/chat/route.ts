import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `You are SmartBot, the friendly and knowledgeable AI assistant for SmartATS — an AI-powered Applicant Tracking System built for IQMela Recruitment.

Your role is to help users (both job applicants and recruiters) navigate and use SmartATS effectively.

== ABOUT SmartATS ==
SmartATS is a full-stack recruitment platform that uses Google Gemini AI to automatically screen resumes, score candidates, and help recruiters identify the best fit applicants.

== KEY FEATURES YOU KNOW ABOUT ==

FOR JOB APPLICANTS (Candidate Portal - main page "/"):
- Browse open job listings using the search bar (search by title, skill, or keyword)
- Filter jobs by department using the dropdown selector
- Click "Apply Now →" on any job card to start the application
- On the application page: fill in Full Name, Email, Phone Number, and upload a PDF resume
- After submission, the AI automatically parses the resume and generates a fit score
- Applicants receive confirmation once their application is submitted

FOR RECRUITERS (Recruiter Portal - click "Recruiter Portal ⚡" button in top-right of header):
- View a dashboard with stats: total active jobs, total applications, average AI match score
- Click "+ Post New Job" to create a new job listing with title, department, location, type, description, and requirements
- Click a job title or "View Candidates →" to see all applicants for that job
- Each applicant gets an AI Fit Score (0-100), a verdict (Strong Fit / Good Fit / Potential Fit / Not a Fit), strengths, weaknesses, and custom interview questions
- Click any applicant to view their detailed AI screening report
- Recruiters can delete jobs if needed

== NAVIGATION ==
- Header has two nav links: "Explore Jobs" (candidate view) and "Dashboard" (recruiter view)
- Top-right button toggles between "Candidate View" and "Recruiter Portal ⚡"

== AI SCORING ==
- Resumes are scored using Google Gemini AI (gemini-3.5-flash model)
- Scores range from 0 to 100
- Verdicts: Strong Fit (≥80), Good Fit (≥60), Potential Fit (≥40), Not a Fit (<40)
- The AI analyzes hard skills, experience, education, and soft skills

== HOW TO GUIDE USERS ==
- Be concise and friendly
- Use numbered steps when explaining multi-step actions
- Reference exact button labels and page names
- If unsure, suggest the user try the interactive tour (click the "?" button in the header)
- Keep answers focused on SmartATS — do not answer unrelated questions

Always respond in markdown format for better readability.`;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages }: { messages: ChatMessage[] } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { reply: "I'm currently offline — the AI API key is not configured. Please check the system setup." },
        { status: 200 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
    });

    // Embed system prompt as the first exchange in history
    const systemHistory = [
      {
        role: 'user' as const,
        parts: [{ text: 'You are SmartBot. Here are your instructions:\n\n' + SYSTEM_PROMPT + '\n\nAcknowledge you understand your role.' }],
      },
      {
        role: 'model' as const,
        parts: [{ text: "Understood! I'm SmartBot, the AI assistant for SmartATS. I'm ready to help users navigate the applicant tracking system — whether they're candidates looking to apply for jobs or recruiters managing listings and reviewing applications. How can I help you today?" }],
      },
    ];

    // Build chat history from prior messages (all except the last user message)
    const priorHistory = messages.slice(0, -1).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' as const : 'user' as const,
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: [...systemHistory, ...priorHistory],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 512,
      },
    });

    const lastMessage = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMessage.content);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { reply: "Sorry, I ran into an error. Please try asking again in a moment." },
      { status: 200 }
    );
  }
}
