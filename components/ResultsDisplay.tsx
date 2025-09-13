
import React from 'react';
import { CalculationResults, RangeAndAverageResults, ANOVAResults, AnalysisMethod, ANOVATableRow } from '../types';
import Table from './Table';

interface ResultsDisplayProps {
  results: CalculationResults | null;
  error: string | null;
}

const ResultCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white shadow-lg rounded-lg p-6">
    <h3 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2 border-gray-200">{title}</h3>
    {children}
  </div>
);

const ResultItem: React.FC<{ label: string; value: number | string | undefined; unit?: string; precision?: number }> = ({ label, value, unit = '', precision = 4 }) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
    <span className="text-sm text-gray-600">{label}:</span>
    <span className="text-sm font-medium text-indigo-700">
      {typeof value === 'number' ? value.toFixed(precision) : value} {unit}
    </span>
  </div>
);

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, error }) => {
  if (error) {
    return (
      <ResultCard title="Error">
        <p className="text-red-600 bg-red-50 p-3 rounded-md">{error}</p>
      </ResultCard>
    );
  }

  if (!results) {
    return (
       <ResultCard title="Results">
         <p className="text-gray-500 italic text-center py-4">No results to display. Perform a calculation first.</p>
       </ResultCard>
    );
  }
  
  const anovaTableHeaders = [
    { key: 'source', label: 'Source of Variation' },
    { key: 'ss', label: 'SS', isNumeric: true },
    { key: 'df', label: 'df', isNumeric: true },
    { key: 'ms', label: 'MS', isNumeric: true },
    { key: 'f', label: 'F-Statistic', isNumeric: true },
  ];

  return (
    <ResultCard title={`${results.method} Results`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <h4 className="text-md font-semibold text-gray-700 mb-2">Key Metrics</h4>
          <ResultItem label="Repeatability (EV)" value={results.repeatabilityEV} />
          <ResultItem label="Reproducibility (AV)" value={results.reproducibilityAV} />
          {results.method === AnalysisMethod.ANOVA && (
            <ResultItem label="Interaction (INT)" value={(results as ANOVAResults).interactionINT} />
          )}
          <ResultItem label="Gage R&R" value={results.gageRR} />
          <ResultItem label="Part Variation (PV)" value={results.partVariationPV} />
          <ResultItem label="Total Variation (TV)" value={results.totalVariationTV} />
        </div>
        {results.method === AnalysisMethod.RangeAverage && (results as RangeAndAverageResults).R_bar !== undefined && (
          <div>
            <h4 className="text-md font-semibold text-gray-700 mb-2">Intermediate Values (R&A)</h4>
            <ResultItem label="Average Range (R̄)" value={(results as RangeAndAverageResults).R_bar} />
            <ResultItem label="Operator Range (X̄diff)" value={(results as RangeAndAverageResults).Xbar_diff} />
            <ResultItem label="Part Range (Rp)" value={(results as RangeAndAverageResults).Rp} />
          </div>
        )}
      </div>

      {results.method === AnalysisMethod.ANOVA && (
        <div>
          <Table<ANOVATableRow>
            title="ANOVA Table"
            headers={anovaTableHeaders}
            data={(results as ANOVAResults).anovaTable}
            className="mt-6"
          />
        </div>
      )}
    </ResultCard>
  );
};

export default ResultsDisplay;
    