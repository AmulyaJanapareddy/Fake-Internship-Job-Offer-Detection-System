/*
  # Create Job Analyses Table for Fraud Detection System

  ## Purpose
  Store job/internship postings submitted by students for fraud analysis,
  along with the calculated risk scores and detection results.

  ## New Tables
  
  ### `job_analyses`
  - `id` (uuid, primary key) - Unique identifier for each analysis
  - `job_title` (text) - Title of the job/internship position
  - `company_name` (text) - Name of the hiring company
  - `recruiter_email` (text) - Email address of the recruiter
  - `job_description` (text) - Full job description text
  - `job_link` (text, nullable) - Optional URL to job posting
  - `risk_score` (integer) - Calculated fraud risk score (0-100)
  - `risk_level` (text) - Risk category: Low, Medium, or High
  - `reasons` (jsonb) - Array of detected red flags and explanations
  - `created_at` (timestamptz) - Timestamp of analysis submission

  ## Security
  - Enable RLS on job_analyses table
  - Allow anyone to insert new analyses (public submissions)
  - Allow anyone to read analyses (for transparency)
  
  ## Notes
  - The system is designed for public use by college students
  - Data helps build a database of fraudulent job patterns
  - JSONB format allows flexible storage of detection reasons
*/

CREATE TABLE IF NOT EXISTS job_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_title text NOT NULL,
  company_name text NOT NULL,
  recruiter_email text NOT NULL,
  job_description text NOT NULL,
  job_link text,
  risk_score integer NOT NULL,
  risk_level text NOT NULL,
  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE job_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit job analyses"
  ON job_analyses
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view job analyses"
  ON job_analyses
  FOR SELECT
  TO anon
  USING (true);

CREATE INDEX IF NOT EXISTS idx_job_analyses_created_at ON job_analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_job_analyses_risk_level ON job_analyses(risk_level);