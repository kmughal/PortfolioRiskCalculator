interface ActionButtonsProps {
  onRunAnalysis: () => void;
  onReset: () => void;
  loading: boolean;
}

export function ActionButtons({ onRunAnalysis, onReset, loading }: ActionButtonsProps) {
  return (
    <div className="button-group">
      <button
        className="run-button"
        onClick={onRunAnalysis}
        disabled={loading}
      >
        {loading ? 'Running...' : 'Run Analysis'}
      </button>
      <button className="reset-button" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
