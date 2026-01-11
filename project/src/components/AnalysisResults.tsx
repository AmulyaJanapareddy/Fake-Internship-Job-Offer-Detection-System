import { CheckCircle, AlertTriangle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { AnalysisResult } from '../types';

interface AnalysisResultsProps {
  result: AnalysisResult;
  onReset: () => void;
}

export function AnalysisResults({ result, onReset }: AnalysisResultsProps) {
  const getRiskConfig = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low':
        return {
          color: 'green',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800',
          icon: CheckCircle,
          message: 'This job posting appears legitimate',
          iconBg: 'bg-green-100',
        };
      case 'Medium':
        return {
          color: 'yellow',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800',
          icon: AlertTriangle,
          message: 'This job posting shows some warning signs',
          iconBg: 'bg-yellow-100',
        };
      case 'High':
        return {
          color: 'red',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          icon: XCircle,
          message: 'This job posting has multiple red flags',
          iconBg: 'bg-red-100',
        };
      default:
        return {
          color: 'gray',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800',
          icon: AlertCircle,
          message: 'Analysis completed',
          iconBg: 'bg-gray-100',
        };
    }
  };

  const config = getRiskConfig(result.riskLevel);
  const Icon = config.icon;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className={`${config.bgColor} ${config.borderColor} border-2 rounded-xl p-6`}>
        <div className="flex items-start gap-4">
          <div className={`${config.iconBg} p-3 rounded-full`}>
            <Icon className={`w-8 h-8 ${config.textColor}`} />
          </div>
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${config.textColor} mb-2`}>
              {result.riskLevel} Risk
            </h3>
            <p className={`${config.textColor} text-lg`}>{config.message}</p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium ${config.textColor}`}>Fraud Risk Score</span>
            <span className={`text-2xl font-bold ${config.textColor}`}>{result.score}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ease-out ${
                result.riskLevel === 'Low'
                  ? 'bg-green-500'
                  : result.riskLevel === 'Medium'
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${result.score}%` }}
            />
          </div>
        </div>
      </div>

      {result.reasons.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-gray-600" />
            Detected Warning Signs
          </h4>
          <ul className="space-y-3">
            {result.reasons.map((reason, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-gray-700 animate-slideIn"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className={`inline-block w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  result.riskLevel === 'Low'
                    ? 'bg-green-500'
                    : result.riskLevel === 'Medium'
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`} />
                <span className="flex-1">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.reasons.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 text-green-700">
            <CheckCircle className="w-5 h-5" />
            <p className="font-medium">No major red flags detected in this job posting.</p>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <p className="text-sm text-blue-800">
          <strong className="font-semibold">Disclaimer:</strong> This tool provides a risk assessment based on common fraud patterns.
          It is not a legal guarantee. Always verify job offers through official company websites and trusted sources before taking action.
        </p>
      </div>

      <button
        onClick={onReset}
        className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors flex items-center justify-center gap-2"
      >
        <RefreshCw className="w-5 h-5" />
        Analyze Another Job
      </button>
    </div>
  );
}
