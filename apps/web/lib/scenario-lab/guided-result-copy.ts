export type IntervalEvidence = { lower: number; upper: number } | null;
export type IntervalInterpretation = "favorable" | "inconclusive" | "unfavorable" | "unavailable";

/**
 * Interprets an already-returned confidence interval relative to no change.
 * It does not calculate an interval, rank scenarios, or create a probability.
 */
export function interpretReturnedInterval(interval: IntervalEvidence, direction: string): IntervalInterpretation {
  if (!interval || !Number.isFinite(interval.lower) || !Number.isFinite(interval.upper)) return "unavailable";
  const directedLower = direction === "minimize" ? -interval.upper : interval.lower;
  const directedUpper = direction === "minimize" ? -interval.lower : interval.upper;
  if (directedLower > 0) return "favorable";
  if (directedUpper < 0) return "unfavorable";
  return "inconclusive";
}

export function intervalInterpretationCopy(kind: IntervalInterpretation): string {
  if (kind === "favorable") return "The reported plausible range remained on the improvement side of no change.";
  if (kind === "inconclusive") return "The plausible range includes no improvement or a worse result. The evidence is inconclusive.";
  if (kind === "unfavorable") return "The reported plausible range indicates worse performance for this result.";
  return "A plausible range was not available for this result.";
}

/** Uses the metric direction already returned by the comparison service. */
export function directionAwareComparisonCopy(scenarioName: string, metricLabel: string, direction: string): string {
  const metric = metricLabel.charAt(0).toLowerCase() + metricLabel.slice(1);
  return direction === "minimize"
    ? `${scenarioName} reduced ${metric} more on average.`
    : `${scenarioName} increased ${metric} more on average.`;
}

export function leaderComparisonCopy(
  scenarioName: string,
  metricLabel: string,
  direction: string,
  intervalKind: IntervalInterpretation,
): string {
  const metric = metricLabel.charAt(0).toLowerCase() + metricLabel.slice(1);
  if (intervalKind === "inconclusive") {
    return `${scenarioName} had the better observed average for ${metric} in this experiment, but the evidence is inconclusive.`;
  }
  if (intervalKind === "unfavorable") {
    return `${scenarioName} ranked first on ${metric}, and the reported range indicates worse performance.`;
  }
  if (intervalKind === "unavailable") {
    return `${scenarioName} had the better observed average for ${metric} in this experiment. A plausible range was not available.`;
  }
  return directionAwareComparisonCopy(scenarioName, metricLabel, direction);
}
