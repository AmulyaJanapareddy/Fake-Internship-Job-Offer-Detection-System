import { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { JobFormData } from '../types';

interface JobAnalysisFormProps {
  onSubmit: (data: JobFormData) => Promise<void>;
  isLoading: boolean;
}

export function JobAnalysisForm({ onSubmit, isLoading }: JobAnalysisFormProps) {
  const [formData, setFormData] = useState<JobFormData>({
    jobTitle: '',
    companyName: '',
    recruiterEmail: '',
    jobDescription: '',
    jobLink: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof JobFormData, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof JobFormData, string>> = {};

    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = 'Job title is required';
    }

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.recruiterEmail.trim()) {
      newErrors.recruiterEmail = 'Recruiter email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.recruiterEmail)) {
      newErrors.recruiterEmail = 'Please enter a valid email address';
    }

    if (!formData.jobDescription.trim()) {
      newErrors.jobDescription = 'Job description is required';
    } else if (formData.jobDescription.trim().length < 20) {
      newErrors.jobDescription = 'Job description must be at least 20 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      await onSubmit(formData);
    }
  };

  const handleChange = (field: keyof JobFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-2">
          Job Title *
        </label>
        <input
          type="text"
          id="jobTitle"
          value={formData.jobTitle}
          onChange={(e) => handleChange('jobTitle', e.target.value)}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
            errors.jobTitle ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="e.g., Software Engineering Intern"
          disabled={isLoading}
        />
        {errors.jobTitle && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.jobTitle}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
          Company Name *
        </label>
        <input
          type="text"
          id="companyName"
          value={formData.companyName}
          onChange={(e) => handleChange('companyName', e.target.value)}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
            errors.companyName ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="e.g., Tech Corp Inc."
          disabled={isLoading}
        />
        {errors.companyName && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.companyName}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="recruiterEmail" className="block text-sm font-medium text-gray-700 mb-2">
          Recruiter Email *
        </label>
        <input
          type="email"
          id="recruiterEmail"
          value={formData.recruiterEmail}
          onChange={(e) => handleChange('recruiterEmail', e.target.value)}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
            errors.recruiterEmail ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="e.g., recruiter@company.com"
          disabled={isLoading}
        />
        {errors.recruiterEmail && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.recruiterEmail}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-2">
          Job Description *
        </label>
        <textarea
          id="jobDescription"
          value={formData.jobDescription}
          onChange={(e) => handleChange('jobDescription', e.target.value)}
          rows={8}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none ${
            errors.jobDescription ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Paste the complete job description here..."
          disabled={isLoading}
        />
        {errors.jobDescription && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.jobDescription}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="jobLink" className="block text-sm font-medium text-gray-700 mb-2">
          Job Website / Offer Link (Optional)
        </label>
        <input
          type="url"
          id="jobLink"
          value={formData.jobLink}
          onChange={(e) => handleChange('jobLink', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
          placeholder="https://example.com/job-posting"
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Analyzing...
          </>
        ) : (
          'Check Fraud Risk'
        )}
      </button>
    </form>
  );
}
