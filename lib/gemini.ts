import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ScreeningAnalysis {
  fitScore: number;
  verdict: 'Strong Fit' | 'Good Fit' | 'Potential Fit' | 'Not a Fit';
  summary: string;
  strengths: string[];
  weaknesses: string[];
  questions: string[];
}

/**
 * Screens a resume against a job description.
 * Falls back to local rule-based grading if GEMINI_API_KEY is not set.
 */
export async function screenResume(
  jobTitle: string,
  jobDescription: string,
  jobRequirements: string,
  resumeText: string
): Promise<ScreeningAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn('⚠️ GEMINI_API_KEY is not configured in .env.local. Falling back to local rule-based parser.');
    return generateFallbackScreening(jobTitle, jobDescription, jobRequirements, resumeText);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-3.5-flash for fast and cost-effective text analysis
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
    });

    const prompt = `
You are an expert recruiter and HR AI assistant. Your task is to analyze the candidate's resume against the job description and requirements.

Job Title: ${jobTitle}
Job Description:
${jobDescription}

Job Requirements:
${jobRequirements}

Candidate Resume Text:
${resumeText}

Provide an objective, detailed screening evaluation in JSON format.
You must analyze:
1. Hard skills match (technical tools, technologies, methodologies).
2. Years of experience match (if specified).
3. Educational qualification fit.
4. Soft skills and culture fit signals.

Respond with a valid JSON object matching the following TypeScript interface:
interface ScreeningAnalysis {
  fitScore: number; // integer 0 to 100
  verdict: 'Strong Fit' | 'Good Fit' | 'Potential Fit' | 'Not a Fit';
  summary: string; // 2-3 sentence professional explanation of the score and fit
  strengths: string[]; // 3-5 bullet points of key matching skills, achievements, or experience
  weaknesses: string[]; // 2-4 bullet points of missing skills, gaps, or areas needing validation
  questions: string[]; // 2-3 custom-tailored interview questions to ask this candidate based on their gaps
}

Ensure the JSON output is well-formed. Return ONLY the JSON object. Do not include markdown formatting, backticks, or prefix/suffix text.
`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1, // low temperature for consistent, objective analysis
      },
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Empty response received from Gemini API');
    }

    const parsedData = JSON.parse(responseText.trim()) as ScreeningAnalysis;
    
    // Validate schema
    if (
      typeof parsedData.fitScore !== 'number' ||
      !['Strong Fit', 'Good Fit', 'Potential Fit', 'Not a Fit'].includes(parsedData.verdict) ||
      typeof parsedData.summary !== 'string' ||
      !Array.isArray(parsedData.strengths) ||
      !Array.isArray(parsedData.weaknesses) ||
      !Array.isArray(parsedData.questions)
    ) {
      throw new Error('Gemini response did not conform to the expected schema');
    }

    return parsedData;
  } catch (error) {
    console.error('❌ Error calling Gemini API:', error);
    console.warn('Falling back to local rule-based analysis due to API error.');
    return generateFallbackScreening(jobTitle, jobDescription, jobRequirements, resumeText);
  }
}

/**
 * Local fallback rule-based analysis when Gemini is unavailable.
 * Performs keyword matching to generate high-fidelity mock reports.
 */
function generateFallbackScreening(
  jobTitle: string,
  jobDescription: string,
  jobRequirements: string,
  resumeText: string
): ScreeningAnalysis {
  const cleanResume = resumeText.toLowerCase();
  
  // Extract key terms from requirements/description
  const combinedSpecs = `${jobTitle} ${jobDescription} ${jobRequirements}`.toLowerCase();
  const commonKeywords = [
    'react', 'next.js', 'nextjs', 'typescript', 'javascript', 'node.js', 'nodejs', 'python', 
    'java', 'c#', 'c++', 'aws', 'docker', 'kubernetes', 'sql', 'nosql', 'mongodb', 'postgresql', 
    'css', 'html', 'git', 'ci/cd', 'agile', 'scrum', 'project management', 'ui/ux', 'design', 
    'machine learning', 'ai', 'data science', 'analytics', 'testing', 'testing', 'security', 
    'rest api', 'graphql', 'figma'
  ];

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  commonKeywords.forEach(kw => {
    if (combinedSpecs.includes(kw)) {
      if (cleanResume.includes(kw)) {
        matchedKeywords.push(kw.toUpperCase());
      } else {
        missingKeywords.push(kw.toUpperCase());
      }
    }
  });

  // Calculate score based on matches
  const totalKeywords = matchedKeywords.length + missingKeywords.length;
  let score = 50; // Neutral starting score

  if (totalKeywords > 0) {
    score = Math.round((matchedKeywords.length / totalKeywords) * 100);
  } else {
    // If no matching keywords in description, check general resume quality
    const resumeWordsCount = resumeText.split(/\s+/).length;
    score = resumeWordsCount > 200 ? 70 : resumeWordsCount > 100 ? 50 : 30;
  }

  // Adjust score based on candidate experience cues in resume
  const experienceYearsRegex = /(\d+)\+?\s*years?\s+of\s+experience|\d+\s*yrs?\s+exp/gi;
  const match = experienceYearsRegex.exec(resumeText);
  if (match) {
    const yrs = parseInt(match[1]);
    if (yrs >= 5) score = Math.min(100, score + 10);
    else if (yrs <= 1) score = Math.max(10, score - 10);
  }

  let verdict: 'Strong Fit' | 'Good Fit' | 'Potential Fit' | 'Not a Fit' = 'Potential Fit';
  if (score >= 80) verdict = 'Strong Fit';
  else if (score >= 60) verdict = 'Good Fit';
  else if (score >= 40) verdict = 'Potential Fit';
  else verdict = 'Not a Fit';

  // Format strengths/weaknesses/questions
  const strengths = matchedKeywords.slice(0, 4).map(kw => `Demonstrates familiarity and hands-on skill with ${kw}.`);
  if (strengths.length === 0) {
    strengths.push('Possesses general professional profile and communication text.');
  } else {
    strengths.push('Shows relevant alignment with job requirements based on keyword matching.');
  }

  const weaknesses = missingKeywords.slice(0, 3).map(kw => `Lacks explicit mention of ${kw} in the resume content.`);
  if (weaknesses.length === 0) {
    weaknesses.push('No obvious core skill gaps detected from basic keywords.');
  }

  const questions = missingKeywords.slice(0, 2).map(kw => `Can you explain your experience (if any) working with ${kw} or a similar tool?`);
  questions.push('Walk us through a challenging project listed in your resume and your specific role in it.');

  return {
    fitScore: score,
    verdict,
    summary: `[DEMO MODE: Rule-based analysis] The candidate matches ${matchedKeywords.length} of the ${totalKeywords} identified keywords. Overall, they show a ${verdict.toLowerCase()} correlation with the requirements listed for the ${jobTitle} role.`,
    strengths,
    weaknesses,
    questions,
  };
}
