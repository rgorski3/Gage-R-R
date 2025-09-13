
import React from 'react';

interface NumberInputProps {
  label: string;
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  required?: boolean;
}

const NumberInput: React.FC<NumberInputProps> = ({ label, id, value, onChange, min, max, step, className = '', required }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = e.target.valueAsNumber;
    if (!isNaN(numValue)) {
      onChange(numValue);
    } else if (e.target.value === '') {
        onChange(0); // Or handle as per requirement, maybe pass NaN up
    }
  };

  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type="number"
        id={id}
        name={id}
        value={value === 0 && !required ? '' : value} // Show empty if 0 and not required, otherwise value
        onChange={handleChange}
        min={min}
        max={max}
        step={step}
        required={required}
        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
      />
    </div>
  );
};

export default NumberInput;
    