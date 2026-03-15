interface RunMetadataProps {
  metadata: {
    runId: number;
    duration: number;
    timestamp: string;
    percentageChanges: Record<string, number>;
  };
  countryFlags: Record<string, string>;
}

export function RunMetadata({ metadata, countryFlags }: RunMetadataProps) {
  return (
    <div className="metadata-box">
      <div className="metadata-item">
        <span className="metadata-label">Run ID:</span> {metadata.runId}
      </div>
      <div className="metadata-item">
        <span className="metadata-label">Timestamp:</span>{' '}
        {new Date(metadata.timestamp).toLocaleString()}
      </div>
      <div className="metadata-item">
        <span className="metadata-label">Duration:</span> {metadata.duration.toFixed(2)} ms
      </div>
      <div className="metadata-item">
        <span className="metadata-label">Percentage Changes:</span>{' '}
        {Object.entries(metadata.percentageChanges)
          .filter(([, change]) => change !== 0)
          .map(([country, change]) =>
            `${countryFlags[country]} ${country}: ${change > 0 ? '+' : ''}${change}%`
          )
          .join(', ')}
      </div>
    </div>
  );
}
