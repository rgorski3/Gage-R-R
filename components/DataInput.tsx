
import React from 'react';

interface DataInputProps {
  numAppraisers: number;
  numParts: number;
  numTrials: number;
  readings: number[][][];
  onReadingsChange: (newReadings: number[][][]) => void;
}

const DataInput: React.FC<DataInputProps> = ({ numAppraisers, numParts, numTrials, readings, onReadingsChange }) => {
  
  const handleReadingChange = (appraiserIdx: number, partIdx: number, trialIdx: number, value: string) => {
    const newReadings = readings.map(appraiserReadings => 
      appraiserReadings.map(partReadings => [...partReadings])
    );
    const numericValue = parseFloat(value);
    newReadings[appraiserIdx][partIdx][trialIdx] = isNaN(numericValue) ? 0 : numericValue; // Store 0 if NaN, or handle error
    onReadingsChange(newReadings);
  };

  if (numAppraisers <= 0 || numParts <= 0 || numTrials <= 0) {
    return <p className="text-center text-slate-400 italic my-4">Set valid numbers of appraisers, parts, and trials to input data.</p>;
  }

  return (
    <div className="space-y-6 overflow-x-auto">
      {Array.from({ length: numAppraisers }).map((_, appraiserIdx) => (
        <div key={appraiserIdx} className="p-4 border border-slate-600 rounded-lg shadow bg-slate-700">
          <h4 className="text-md font-semibold text-sky-300 mb-3">Appraiser {String.fromCharCode(65 + appraiserIdx)}</h4>
          <div className="grid gap-4" style={{gridTemplateColumns: `repeat(${numParts}, minmax(100px, 1fr))`}}>
            {Array.from({ length: numParts }).map((_, partIdx) => (
              <div key={partIdx} className="p-3 border border-slate-500 rounded-md bg-slate-600">
                <h5 className="text-sm font-medium text-slate-200 mb-2 text-center">Part {partIdx + 1}</h5>
                {Array.from({ length: numTrials }).map((_, trialIdx) => (
                  <div key={trialIdx} className="mb-2">
                    <label htmlFor={`reading-${appraiserIdx}-${partIdx}-${trialIdx}`} className="sr-only">
                      Trial {trialIdx + 1} for Appraiser {String.fromCharCode(65 + appraiserIdx)}, Part {partIdx + 1}
                    </label>
                    <input
                      type="number"
                      id={`reading-${appraiserIdx}-${partIdx}-${trialIdx}`}
                      value={readings[appraiserIdx]?.[partIdx]?.[trialIdx] ?? ''}
                      onChange={(e) => handleReadingChange(appraiserIdx, partIdx, trialIdx, e.target.value)}
                      placeholder={`Trial ${trialIdx + 1}`}
                      className="w-full px-2 py-1.5 text-sm bg-slate-500 border border-slate-400 text-slate-50 placeholder-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500"
                      step="any"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DataInput;
