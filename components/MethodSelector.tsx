
import React from 'react';
import { AnalysisMethod } from '../types';

interface MethodSelectorProps {
  selectedMethod: AnalysisMethod;
  onChange: (method: AnalysisMethod) => void;
}

const MethodSelector: React.FC<MethodSelectorProps> = ({ selectedMethod, onChange }) => {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-medium text-gray-900 mb-2">Select Analysis Method</h3>
      <div className="flex space-x-4">
        {Object.values(AnalysisMethod).map((method) => (
          <label key={method} className="flex items-center space-x-2 cursor-pointer p-2 rounded-md hover:bg-gray-50">
            <input
              type="radio"
              name="analysisMethod"
              value={method}
              checked={selectedMethod === method}
              onChange={() => onChange(method)}
              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
            />
            <span className="text-sm text-gray-700">{method}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default MethodSelector;
    