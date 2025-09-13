
import { MeasurementData, RangeAndAverageResults, AnalysisMethod } from '../types';
import { getD2Value } from './d2Service';

export function calculateRangeAverage(data: MeasurementData): RangeAndAverageResults | string {
  const { appraisers: numAppraisers, parts: numParts, trials: numTrials, readings } = data;

  if (numTrials < 2) return "Number of trials must be at least 2.";
  if (numAppraisers < 2) return "Number of appraisers must be at least 2.";
  if (numParts < 1) return "Number of parts must be at least 1.";


  // Calculate R_bar (Average Range)
  let totalRangeSum = 0;
  let rangeCount = 0;
  for (let i = 0; i < numAppraisers; i++) {
    for (let j = 0; j < numParts; j++) {
      const trialReadings = readings[i][j];
      if (trialReadings.length < numTrials) return `Missing trials for Appraiser ${i+1}, Part ${j+1}`;
      const maxReading = Math.max(...trialReadings.slice(0, numTrials));
      const minReading = Math.min(...trialReadings.slice(0, numTrials));
      totalRangeSum += (maxReading - minReading);
      rangeCount++;
    }
  }
  if (rangeCount === 0) return "No ranges to calculate.";
  const R_bar = totalRangeSum / rangeCount;

  // Repeatability (EV)
  const d2_ev_z = numParts * numAppraisers;
  const d2_ev_w = numTrials;
  const d2_ev = getD2Value(d2_ev_z, d2_ev_w);
  if (d2_ev === undefined) return `d2 value not found for EV calculation (Z=${d2_ev_z}, W=${d2_ev_w}). Check input parameters against d2 table limits.`;
  const repeatabilityEV = (5.15 * R_bar) / d2_ev;

  // Appraiser Averages and Xbar_R_op for Reproducibility
  const appraiserAverages: number[] = new Array(numAppraisers).fill(0);
  const appraiserReadingCounts: number[] = new Array(numAppraisers).fill(0);

  for (let i = 0; i < numAppraisers; i++) {
    let sum = 0;
    let count = 0;
    for (let j = 0; j < numParts; j++) {
      for (let k = 0; k < numTrials; k++) {
        sum += readings[i][j][k];
        count++;
      }
    }
    if (count > 0) {
      appraiserAverages[i] = sum / count;
      appraiserReadingCounts[i] = count;
    }
  }
  
  if (appraiserAverages.some(avg => isNaN(avg))) return "Could not compute all appraiser averages.";

  const sortedAppraiserIndices = appraiserAverages
    .map((avg, index) => ({ avg, index }))
    .sort((a, b) => a.avg - b.avg);
  
  const idxMinAvgAppraiser = sortedAppraiserIndices[0].index;
  const idxMaxAvgAppraiser = sortedAppraiserIndices[numAppraisers - 1].index;

  let sumOperatorRanges = 0;
  let operatorRangeCount = 0;

  for (let j = 0; j < numParts; j++) {
    for (let k = 0; k < numTrials; k++) {
      const readingMinAvgOp = readings[idxMinAvgAppraiser][j][k];
      const readingMaxAvgOp = readings[idxMaxAvgAppraiser][j][k];
      sumOperatorRanges += Math.abs(readingMaxAvgOp - readingMinAvgOp); // PDF implies Max - Min, results positive
      operatorRangeCount++;
    }
  }
  const Xbar_R_op = operatorRangeCount > 0 ? sumOperatorRanges / operatorRangeCount : 0;
  
  // Alternative Xbar_diff (simpler, often used): Max(appraiser_averages) - Min(appraiser_averages)
  const Xbar_diff = appraiserAverages[idxMaxAvgAppraiser] - appraiserAverages[idxMinAvgAppraiser];


  // Reproducibility (AV)
  const d2_av_z = 1;
  const d2_av_w = numAppraisers;
  const d2_av = getD2Value(d2_av_z, d2_av_w);
  if (d2_av === undefined) return `d2 value not found for AV calculation (Z=${d2_av_z}, W=${d2_av_w}). Check input parameters. Appraisers must be >= 2.`;
  
  const avTerm = ((5.15 * Xbar_R_op) / d2_av)**2 - (repeatabilityEV**2 / (numParts * numTrials));
  const reproducibilityAV = avTerm > 0 ? Math.sqrt(avTerm) : 0;

  // Gage R&R
  const gageRR = Math.sqrt(repeatabilityEV**2 + reproducibilityAV**2);

  // Part Variation (PV)
  const partAverages: number[] = new Array(numParts).fill(0);
  for (let j = 0; j < numParts; j++) {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < numAppraisers; i++) {
      for (let k = 0; k < numTrials; k++) {
        sum += readings[i][j][k];
        count++;
      }
    }
    if (count > 0) partAverages[j] = sum / count;
  }
  if (partAverages.some(isNaN)) return "Could not compute all part averages.";
  
  const Rp = Math.max(...partAverages) - Math.min(...partAverages);

  const d2_pv_z = 1;
  const d2_pv_w = numParts;
  const d2_pv = getD2Value(d2_pv_z, d2_pv_w);
  if (d2_pv === undefined) return `d2 value not found for PV calculation (Z=${d2_pv_z}, W=${d2_pv_w}). Check input parameters. Parts must be >= 2 for d2 table, or handle if 1 part.`;
  const partVariationPV = (5.15 * Rp) / d2_pv;

  // Total Variation (TV)
  const totalVariationTV = Math.sqrt(gageRR**2 + partVariationPV**2);

  return {
    method: AnalysisMethod.RangeAverage,
    repeatabilityEV,
    reproducibilityAV,
    gageRR,
    partVariationPV,
    totalVariationTV,
    R_bar,
    Xbar_diff: Xbar_R_op, // Using Xbar_R_op from PDF example logic
    Rp,
  };
}
    