export interface PortfolioRiskRequest {
  countryPercentageChanges: Record<string, number>;
}

export interface PortfolioRiskResult {
  portfolioName: string;
  country: string;
  totalOutstandingLoanAmount: number;
  scenarioCollateralValue: number;
  expectedLoss: number;
}

export interface PortfolioRiskMetadata {
  runId: number;
  timestamp: string;
  percentageChanges: Record<string, number>;
  durationMs: number;
}

export interface PortfolioRiskResponse {
  metadata: PortfolioRiskMetadata;
  results: PortfolioRiskResult[];
}

export interface PortfolioRiskRunHistory {
  runId: number;
  timestamp: string;
  percentageChanges: Record<string, number>;
  duration: string;
}

export interface CountryPercentageChange {
  country: string;
  percentageChange: number;
}
