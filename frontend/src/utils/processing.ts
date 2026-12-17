import { PROCESSING_STAGES, REQUEST_TIMEOUT_MS } from '../config';

export type StageState = 'done' | 'active' | 'todo';

export interface ProcessingView {
  stages: { label: string; state: StageState }[];
  /** 0 to 1: how much of the 6 second limit has been used. */
  timeUsed: number;
  secondsLeft: number;
}

/** What the processing screen shows after `elapsedMs`. */
export const getProcessingView = (elapsedMs: number): ProcessingView => {
  const activeIndex = PROCESSING_STAGES.reduce(
    (last, stage, index) => (elapsedMs >= stage.afterMs ? index : last),
    0,
  );
  return {
    stages: PROCESSING_STAGES.map((stage, index) => ({
      label: stage.label,
      state: index < activeIndex ? 'done' : index === activeIndex ? 'active' : 'todo',
    })),
    timeUsed: Math.min(elapsedMs / REQUEST_TIMEOUT_MS, 1),
    secondsLeft: Math.max(0, Math.ceil((REQUEST_TIMEOUT_MS - elapsedMs) / 1000)),
  };
};
