
import { MeasurementData, ANOVAResults, ANOVATableRow, AnalysisMethod } from '../types';

export function calculateANOVA(data: MeasurementData): ANOVAResults | string {
  const { appraisers: a, parts: b, trials: n, readings } = data;
  const N = a * b * n;

  if (n < 2) return "Number of trials must be at least 2 for ANOVA calculations.";
  if (a < 2) return "Number of appraisers must be at least 2 for ANOVA calculations involving appraiser effects.";
  if (b < 2) return "Number of parts must be at least 2 for ANOVA calculations involving part effects.";


  // Sums
  let Y_grand_total = 0;
  const Y_i_appraiser_sum: number[] = new Array(a).fill(0);
  const Y_j_part_sum: number[] = new Array(b).fill(0);
  const Y_ij_interaction_sum: number[][] = Array(a).fill(null).map(() => Array(b).fill(0));
  const Y_ijk_sum_sq_individual = 0; // for TSS

  for (let i = 0; i < a; i++) {
    for (let j = 0; j < b; j++) {
      for (let k = 0; k < n; k++) {
        const reading = readings[i][j][k];
        if (typeof reading !== 'number' || isNaN(reading)) return `Invalid reading at Appraiser ${i+1}, Part ${j+1}, Trial ${k+1}. Ensure all data is entered.`;
        Y_grand_total += reading;
        Y_i_appraiser_sum[i] += reading;
        Y_j_part_sum[j] += reading;
        Y_ij_interaction_sum[i][j] += reading;
      }
    }
  }
  
  const C = (Y_grand_total ** 2) / N; // Correction Factor

  let sum_sq_Y_i_appraiser = 0;
  for (let i = 0; i < a; i++) sum_sq_Y_i_appraiser += (Y_i_appraiser_sum[i] ** 2) / (b * n);
  const SSA = sum_sq_Y_i_appraiser - C;

  let sum_sq_Y_j_part = 0;
  for (let j = 0; j < b; j++) sum_sq_Y_j_part += (Y_j_part_sum[j] ** 2) / (a * n);
  const SSB = sum_sq_Y_j_part - C;

  let sum_sq_Y_ij_interaction = 0;
  for (let i = 0; i < a; i++) {
    for (let j = 0; j < b; j++) {
      sum_sq_Y_ij_interaction += (Y_ij_interaction_sum[i][j] ** 2) / n;
    }
  }
  const SSAB = sum_sq_Y_ij_interaction - C - SSA - SSB;

  let sum_sq_Y_ijk_individual = 0;
   for (let i = 0; i < a; i++) {
    for (let j = 0; j < b; j++) {
      for (let k = 0; k < n; k++) {
         sum_sq_Y_ijk_individual += readings[i][j][k] ** 2;
      }
    }
  }
  const TSS = sum_sq_Y_ijk_individual - C;
  const SSE = TSS - SSA - SSB - SSAB;

  // Degrees of Freedom
  const dfA = a - 1;
  const dfB = b - 1;
  const dfAB = (a - 1) * (b - 1);
  const dfE = a * b * (n - 1);
  const dfT = N - 1;

  // Mean Squares
  const MSA = dfA > 0 ? SSA / dfA : undefined;
  const MSB = dfB > 0 ? SSB / dfB : undefined;
  const MSAB = dfAB > 0 ? SSAB / dfAB : undefined;
  const MSE = dfE > 0 ? SSE / dfE : undefined;

  if (MSE === undefined || MSE < 0) return "Error in calculation: MSE is undefined or negative.";


  // F-Statistics
  const FA = MSA !== undefined && MSE !== undefined && MSE > 0 ? MSA / MSE : undefined;
  const FB = MSB !== undefined && MSE !== undefined && MSE > 0 ? MSB / MSE : undefined;
  const FAB = MSAB !== undefined && MSE !== undefined && MSE > 0 ? MSAB / MSE : undefined;

  const anovaTable: ANOVATableRow[] = [
    { source: 'Appraiser (A)', ss: SSA, df: dfA, ms: MSA, f: FA },
    { source: 'Part (B)', ss: SSB, df: dfB, ms: MSB, f: FB },
    { source: 'Appraiser x Part (AB)', ss: SSAB, df: dfAB, ms: MSAB, f: FAB },
    { source: 'Gage Error (Repeatability)', ss: SSE, df: dfE, ms: MSE },
    { source: 'Total', ss: TSS, df: dfT },
  ];

  // Components of Variation
  const repeatabilityEV = 5.15 * Math.sqrt(MSE);

  let reproducibilityAV_variance = 0;
  if (MSA !== undefined && MSAB !== undefined && (b*n) > 0) {
    reproducibilityAV_variance = (MSA - MSAB) / (b * n);
  }
  const reproducibilityAV = 5.15 * Math.sqrt(Math.max(0, reproducibilityAV_variance));
  
  let interactionINT_variance = 0;
  if (MSAB !== undefined && MSE !== undefined && n > 0) {
     interactionINT_variance = (MSAB - MSE) / n;
  }
  const interactionINT = 5.15 * Math.sqrt(Math.max(0, interactionINT_variance));

  const gageRR = Math.sqrt(repeatabilityEV**2 + reproducibilityAV**2 + interactionINT**2);

  let partVariationPV_variance = 0;
  if (MSB !== undefined && MSAB !== undefined && (a*n) > 0) { // Using MSAB as per PDF pg 8 formula (15) and pg 12 example for Vp
    partVariationPV_variance = (MSB - MSAB) / (a * n);
  } else if (MSB !== undefined && MSE !== undefined && (a*n) > 0 && MSAB === undefined ) { // If interaction term is not applicable (e.g. dfAB = 0)
    partVariationPV_variance = (MSB - MSE) / (a * n);
  }
  const partVariationPV = 5.15 * Math.sqrt(Math.max(0, partVariationPV_variance));
  
  const totalVariationTV = Math.sqrt(gageRR**2 + partVariationPV**2);

  return {
    method: AnalysisMethod.ANOVA,
    anovaTable,
    repeatabilityEV,
    reproducibilityAV,
    interactionINT,
    gageRR,
    partVariationPV,
    totalVariationTV,
  };
}
    