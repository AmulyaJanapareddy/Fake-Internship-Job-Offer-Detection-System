export interface JobFormData {
  jobTitle: string;
  companyName: string;
  recruiterEmail: string;
  jobDescription: string;
  jobLink?: string;
}

export interface AnalysisResult {
  success: boolean;
  riskLevel: 'Low' | 'Medium' | 'High';
  score: number;
  reasons: string[];
  analysisId?: string;
  error?: string;
}
