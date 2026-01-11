import { useState } from 'react';
import { Shield, AlertCircle } from 'lucide-react';
import { JobAnalysisForm } from './components/JobAnalysisForm';
import { AnalysisResults } from './components/AnalysisResults';
import { JobFormData, AnalysisResult } from './types';

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeJob = async (formData: JobFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-job`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze job posting');
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-12 h-12 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              Fake Job Detector
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Protect yourself from fraudulent internships and job offers. Get an instant fraud risk assessment to help you stay safe.
          </p>
        </header>

        <main className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {!result ? (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Analyze a Job Posting
                </h2>
                <p className="text-gray-600">
                  Fill in the details below to check if a job offer might be fraudulent.
                </p>
              </div>
              <JobAnalysisForm onSubmit={handleAnalyzeJob} isLoading={isLoading} />
            </>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Analysis Results
                </h2>
                <p className="text-gray-600">
                  Here's what we found about this job posting:
                </p>
              </div>
              <AnalysisResults result={result} onReset={handleReset} />
            </>
          )}
        </main>

        <footer className="mt-8 text-center text-sm text-gray-500">
          <p>
            Built to help students identify and avoid job scams.
          </p>
          <p className="mt-2">
            Always verify job offers through official company channels.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
