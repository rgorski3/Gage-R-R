
import React, { useState, useEffect, useCallback } from 'react';
import DataInput from './components/DataInput';
import ResultsDisplay from './components/ResultsDisplay';
import MethodSelector from './components/MethodSelector';
import NumberInput from './components/NumberInput';
import Button from './components/Button';
import { AnalysisMethod, MeasurementData, CalculationResults } from './types';
import { calculateRangeAverage } from './services/rangeAverageService';
import { calculateANOVA } from './services/anovaService';
import { EXAMPLE_DATA_READINGS, EXAMPLE_NUM_APPRAISERS, EXAMPLE_NUM_PARTS, EXAMPLE_NUM_TRIALS } from './constants';

const App: React.FC = () => {
  const [numAppraisers, setNumAppraisers] = useState<number>(EXAMPLE_NUM_APPRAISERS);
  const [numParts, setNumParts] = useState<number>(EXAMPLE_NUM_PARTS);
  const [numTrials, setNumTrials] = useState<number>(EXAMPLE_NUM_TRIALS);
  
  const [readings, setReadings] = useState<number[][][]>(() => 
    EXAMPLE_DATA_READINGS // Initialize with example data
  );

  const [selectedMethod, setSelectedMethod] = useState<AnalysisMethod>(AnalysisMethod.RangeAverage);
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const initializeReadings = useCallback((app: number, prt: number, trl: number, fillData?: number[][][]) => {
    if (app > 0 && prt > 0 && trl > 0) {
      if (fillData) {
        setReadings(fillData);
      } else {
        setReadings(
          Array(app).fill(null).map(() =>
            Array(prt).fill(null).map(() =>
              Array(trl).fill(0) // Initialize with 0 or empty strings
            )
          )
        );
      }
    } else {
      setReadings([]);
    }
  }, []);
  
  // Effect to resize/reinitialize readings when dimensions change
  useEffect(() => {
    // Only re-initialize if not loading example data (which sets readings directly)
    // And if current readings dimensions don't match numAppraisers, numParts, numTrials
    if (readings.length !== numAppraisers || 
        (readings[0] && readings[0].length !== numParts) ||
        (readings[0] && readings[0][0] && readings[0][0].length !== numTrials)) {
      initializeReadings(numAppraisers, numParts, numTrials);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numAppraisers, numParts, numTrials, initializeReadings]);


  const handleCalculate = () => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    const measurementData: MeasurementData = {
      appraisers: numAppraisers,
      parts: numParts,
      trials: numTrials,
      readings,
    };
    
    // Validate all readings are numbers
    for (let i = 0; i < numAppraisers; i++) {
        for (let j = 0; j < numParts; j++) {
            for (let k = 0; k < numTrials; k++) {
                if (typeof readings[i]?.[j]?.[k] !== 'number' || isNaN(readings[i][j][k])) {
                    setError(`Invalid data at Appraiser ${String.fromCharCode(65+i)}, Part ${j+1}, Trial ${k+1}. Please enter numeric values.`);
                    setIsLoading(false);
                    return;
                }
            }
        }
    }


    try {
      let calcResult: CalculationResults | string;
      if (selectedMethod === AnalysisMethod.RangeAverage) {
        calcResult = calculateRangeAverage(measurementData);
      } else {
        calcResult = calculateANOVA(measurementData);
      }

      if (typeof calcResult === 'string') {
        setError(calcResult);
      } else {
        setResults(calcResult);
      }
    } catch (e: any) {
      setError(`Calculation failed: ${e.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearData = () => {
    initializeReadings(numAppraisers, numParts, numTrials);
    setResults(null);
    setError(null);
  };
  
  const handleLoadExample = () => {
    setNumAppraisers(EXAMPLE_NUM_APPRAISERS);
    setNumParts(EXAMPLE_NUM_PARTS);
    setNumTrials(EXAMPLE_NUM_TRIALS);
    // Directly set readings from example, useEffect will not re-init to zeros
    setReadings(JSON.parse(JSON.stringify(EXAMPLE_DATA_READINGS))); // Deep copy
    setResults(null);
    setError(null);
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-700 p-4 sm:p-6 md:p-8 text-gray-100">
      <header className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-400">
          Gage R&R Calculator
        </h1>
        <p className="mt-3 text-lg text-slate-400 max-w-2xl mx-auto">
          Analyze measurement system variation using Range & Average or ANOVA methods.
        </p>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Control Panel */}
        <div className="lg:col-span-1 bg-slate-800 p-6 rounded-xl shadow-2xl space-y-6 self-start sticky top-8">
          <div>
            <h2 className="text-2xl font-semibold text-sky-300 mb-4 border-b border-slate-700 pb-2">Configuration</h2>
            <NumberInput label="Number of Appraisers" id="numAppraisers" value={numAppraisers} onChange={setNumAppraisers} min={2} className="text-slate-300 [&_label]:text-slate-300 [&_input]:bg-slate-700 [&_input]:border-slate-600 [&_input]:text-sky-300" />
            <NumberInput label="Number of Parts" id="numParts" value={numParts} onChange={setNumParts} min={1} className="text-slate-300 [&_label]:text-slate-300 [&_input]:bg-slate-700 [&_input]:border-slate-600 [&_input]:text-sky-300" />
            <NumberInput label="Number of Trials" id="numTrials" value={numTrials} onChange={setNumTrials} min={2} className="text-slate-300 [&_label]:text-slate-300 [&_input]:bg-slate-700 [&_input]:border-slate-600 [&_input]:text-sky-300" />
          </div>
          
          <div className="[&_h3]:text-sky-300 [&_span]:text-slate-300 [&_label:hover]:bg-slate-700/50 [&_input]:ring-offset-slate-800 [&_input:focus]:ring-sky-500">
            <MethodSelector selectedMethod={selectedMethod} onChange={setSelectedMethod} />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700">
             <Button onClick={handleCalculate} disabled={isLoading} className="w-full bg-sky-500 hover:bg-sky-600 focus:ring-sky-400 text-slate-900 font-bold">
              {isLoading ? 'Calculating...' : 'Calculate R&R'}
            </Button>
            <Button onClick={handleLoadExample} variant="secondary" className="w-full bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-400 text-slate-900">
              Load Example Data
            </Button>
             <Button onClick={handleClearData} variant="secondary" className="w-full bg-slate-600 hover:bg-slate-500 focus:ring-slate-400 text-sky-300">
              Clear Input Data
            </Button>
          </div>
        </div>

        {/* Data Input and Results */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-800 p-6 rounded-xl shadow-2xl">
            <h2 className="text-2xl font-semibold text-sky-300 mb-6 border-b border-slate-700 pb-3">Measurement Data Input</h2>
            {(numAppraisers > 0 && numParts > 0 && numTrials > 0) ? (
              <DataInput
                numAppraisers={numAppraisers}
                numParts={numParts}
                numTrials={numTrials}
                readings={readings}
                onReadingsChange={setReadings}
              />
            ) : (
              <p className="text-center text-slate-400 italic py-8">
                Please set the number of appraisers, parts, and trials above to begin entering data.
              </p>
            )}
          </div>
          
          <div className="bg-slate-800 p-6 rounded-xl shadow-2xl [&_h3]:text-sky-300 [&_span]:text-slate-300 [&_div_div_span.text-indigo-700]:text-emerald-400 [&_div.bg-white]:bg-slate-700/30 [&_table]:text-slate-300 [&_thead]:bg-slate-700/80 [&_th]:text-sky-400 [&_tbody_tr:nth-child(even)]:bg-slate-700/50 [&_tbody_tr:hover]:bg-slate-600/50 [&_td]:border-slate-700 [&_p.text-red-600]:text-red-400 [&_p.bg-red-50]:bg-red-900/30">
            <ResultsDisplay results={results} error={error} />
          </div>
        </div>
      </div>
       <footer className="text-center mt-12 py-6 border-t border-slate-700">
        <p className="text-sm text-slate-500">Gage R&R Calculator &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default App;

    