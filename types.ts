
export enum AnalysisMethod {
  RangeAverage = 'Range & Average',
  ANOVA = 'ANOVA',
}

export interface MeasurementData {
  appraisers: number;
  parts: number;
  trials: number;
  readings: number[][][]; // readings[appraiserIdx][partIdx][trialIdx]
}

export interface RangeAndAverageResults {
  method: AnalysisMethod.RangeAverage;
  repeatabilityEV: number;
  reproducibilityAV: number;
  gageRR: number;
  partVariationPV: number;
  totalVariationTV: number;
  R_bar?: number;
  Xbar_diff?: number; // Or Xbar_R_op
  Rp?: number;
}

export interface ANOVATableRow {
  source: string;
  ss: number; // Sum of Squares
  df: number; // Degrees of Freedom
  ms?: number; // Mean Square
  f?: number;  // F-Statistic
}

export interface ANOVAResults {
  method: AnalysisMethod.ANOVA;
  anovaTable: ANOVATableRow[];
  repeatabilityEV: number;
  reproducibilityAV: number;
  interactionINT: number;
  gageRR: number;
  partVariationPV: number;
  totalVariationTV: number;
}

export type CalculationResults = RangeAndAverageResults | ANOVAResults;

// For d2 constants, Z is rows, W is columns in typical tables
// PDF Appendix A: Z is # of samples (1 to >15), W is sample size (2 to 15)
// Let's use Z as specified in formulas (e.g. numParts*numAppraisers) and W as sample size (e.g. numTrials)
export interface D2ConstantKey {
  z: number | string; // Use string for '>15'
  w: number;
}
    