import type {
  PortfolioRiskRequest,
  PortfolioRiskResponse,
  PortfolioRiskRunHistory,
} from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5100/api/portfolio-risk";

const parseDurationToMs = (duration: string): number => {
  const match = duration.match(/(\d+):(\d+):(\d+)(?:\.(\d+))?/);
  if (!match) return 0;

  const [, hours, minutes, seconds, fraction = '0'] = match;
  return (
    parseInt(hours, 10) * 3600000 +
    parseInt(minutes, 10) * 60000 +
    parseInt(seconds, 10) * 1000 +
    parseInt(fraction.padEnd(3, '0').slice(0, 3), 10)
  );
};

const fetchJson = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
};

export const api = {
  async getCountries(): Promise<string[]> {
    return fetchJson<string[]>(`${API_BASE}/countries`);
  },

  async runPortfolioRisk(request: PortfolioRiskRequest): Promise<PortfolioRiskResponse> {
    return fetchJson<PortfolioRiskResponse>(`${API_BASE}/analyses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  },

  async getHistory(): Promise<PortfolioRiskRunHistory[]> {
    return fetchJson<PortfolioRiskRunHistory[]>(`${API_BASE}/analyses`);
  },

  async getRunResults(runId: number): Promise<PortfolioRiskResponse> {
    const [results, history] = await Promise.all([
      fetchJson<PortfolioRiskResponse["results"]>(`${API_BASE}/analyses/${runId}`),
      fetchJson<PortfolioRiskRunHistory[]>(`${API_BASE}/analyses`),
    ]);

    const runMetadata = history.find((r) => r.runId === runId);
    if (!runMetadata) {
      throw new Error(`Run metadata not found for ID ${runId}`);
    }

    return {
      metadata: {
        runId: runMetadata.runId,
        timestamp: runMetadata.timestamp,
        percentageChanges: runMetadata.percentageChanges,
        durationMs: parseDurationToMs(runMetadata.duration),
      },
      results,
    };
  },
};
