import React, { useEffect, useRef } from 'react';

interface DataPollerProps {
  /** The function to fetch your data */
  onPoll: () => Promise<void> | void;
  /** Interval in milliseconds (default: 15s) */
  interval?: number;
  /** Manual toggle to pause polling */
  enabled?: boolean;
}

const DataPoller: React.FC<DataPollerProps> = ({ 
  onPoll, 
  interval = 15000, 
  enabled = true 
}) => {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onPollRef = useRef(onPoll);

  // Update ref when onPoll changes to avoid re-triggering the main effect unnecessarily
  useEffect(() => {
    onPollRef.current = onPoll;
  }, [onPoll]);

  useEffect(() => {
    if (!enabled) return;

    const runPoll = async () => {
      // Only execute if the tab is focused/visible
      if (document.visibilityState === 'visible') {
        try {
          await onPollRef.current();
        } catch (error) {
          console.error("Polling error:", error);
        }
      }
    };

    const startTimer = () => {
      stopTimer();
      timerRef.current = setInterval(runPoll, interval);
    };

    const stopTimer = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    // Listen for tab switching
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        runPoll(); // Refresh immediately when coming back
        startTimer();
      } else {
        stopTimer();
      }
    };

    startTimer();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [interval, enabled]);

  return null; // Logic-only component, renders nothing
};

export default DataPoller;
