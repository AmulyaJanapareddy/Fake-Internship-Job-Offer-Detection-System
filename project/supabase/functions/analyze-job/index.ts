import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface JobAnalysisRequest {
  jobTitle: string;
  companyName: string;
  recruiterEmail: string;
  jobDescription: string;
  jobLink?: string;
}

interface RiskFactor {
  reason: string;
  weight: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body: JobAnalysisRequest = await req.json();
    const { jobTitle, companyName, recruiterEmail, jobDescription, jobLink } = body;

    const riskFactors: RiskFactor[] = [];

    const emailLower = recruiterEmail.toLowerCase();
    const descriptionLower = jobDescription.toLowerCase();
    const companyLower = companyName.toLowerCase();

    const freeEmailDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'protonmail.com'];
    const emailDomain = emailLower.split('@')[1];
    
    if (freeEmailDomains.includes(emailDomain)) {
      riskFactors.push({
        reason: `Uses free email domain (${emailDomain}) instead of company email`,
        weight: 25
      });
    }

    const companyWords = companyLower.split(/\s+/);
    let domainMatchFound = false;
    for (const word of companyWords) {
      if (word.length > 3 && emailDomain.includes(word)) {
        domainMatchFound = true;
        break;
      }
    }
    
    if (!domainMatchFound && !freeEmailDomains.includes(emailDomain)) {
      riskFactors.push({
        reason: 'Company name does not match email domain',
        weight: 20
      });
    }

    const scamKeywords = [
      { keyword: 'registration fee', weight: 30 },
      { keyword: 'pay to confirm', weight: 35 },
      { keyword: 'payment required', weight: 30 },
      { keyword: 'limited slots', weight: 15 },
      { keyword: 'urgent joining', weight: 15 },
      { keyword: 'no interview', weight: 25 },
      { keyword: 'guaranteed job', weight: 20 },
      { keyword: 'work from home easy money', weight: 25 },
      { keyword: 'training fee', weight: 30 },
      { keyword: 'refundable deposit', weight: 25 },
      { keyword: 'act now', weight: 15 },
      { keyword: 'immediate start', weight: 10 },
    ];

    for (const { keyword, weight } of scamKeywords) {
      if (descriptionLower.includes(keyword)) {
        riskFactors.push({
          reason: `Contains suspicious keyword: "${keyword}"`,
          weight
        });
      }
    }

    const capsWords = jobDescription.split(/\s+/).filter(word => {
      return word.length > 3 && word === word.toUpperCase() && /[A-Z]/.test(word);
    });
    
    if (capsWords.length > 5) {
      riskFactors.push({
        reason: 'Excessive use of capitalization (unprofessional)',
        weight: 15
      });
    }

    const salaryMatch = descriptionLower.match(/(?:salary|pay|earn).*?(\d+[,\d]*)/i);
    if (salaryMatch) {
      const salaryAmount = parseInt(salaryMatch[1].replace(/,/g, ''));
      if (salaryAmount > 100000 && descriptionLower.includes('intern')) {
        riskFactors.push({
          reason: 'Unrealistically high salary for internship position',
          weight: 20
        });
      }
    }

    const urgencyWords = ['urgent', 'immediate', 'asap', 'hurry', 'limited time'];
    const urgencyCount = urgencyWords.filter(word => descriptionLower.includes(word)).length;
    if (urgencyCount >= 2) {
      riskFactors.push({
        reason: 'Creates false sense of urgency',
        weight: 15
      });
    }

    if (jobDescription.length < 100) {
      riskFactors.push({
        reason: 'Very brief job description (lacks detail)',
        weight: 10
      });
    }

    const grammarIssues = [
      /[a-z][.!?][a-z]/,
      /\b(your|you're)\s+(their|there|they're)\b/i,
      /\s{3,}/
    ];
    
    let grammarProblems = 0;
    for (const pattern of grammarIssues) {
      if (pattern.test(jobDescription)) {
        grammarProblems++;
      }
    }
    
    if (grammarProblems >= 2) {
      riskFactors.push({
        reason: 'Poor grammar and formatting',
        weight: 15
      });
    }

    let totalScore = riskFactors.reduce((sum, factor) => sum + factor.weight, 0);
    totalScore = Math.min(totalScore, 100);

    let riskLevel: string;
    if (totalScore <= 30) {
      riskLevel = 'Low';
    } else if (totalScore <= 60) {
      riskLevel = 'Medium';
    } else {
      riskLevel = 'High';
    }

    const reasons = riskFactors.map(f => f.reason);

    const { data, error } = await supabase
      .from('job_analyses')
      .insert({
        job_title: jobTitle,
        company_name: companyName,
        recruiter_email: recruiterEmail,
        job_description: jobDescription,
        job_link: jobLink || null,
        risk_score: totalScore,
        risk_level: riskLevel,
        reasons: reasons
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({
        success: true,
        riskLevel,
        score: totalScore,
        reasons,
        analysisId: data.id
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error analyzing job:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to analyze job posting'
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});