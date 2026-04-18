import React, { useEffect, useState } from 'react';
import { differenceInSeconds } from 'date-fns';

const Timer = ({ endTime, onEnd }) => {
  const [timeLeft, setTimeLeft] = useState(differenceInSeconds(new Date(endTime), new Date()));

  useEffect(() => {
    if (timeLeft <= 0) {
      if (onEnd) onEnd();
      return;
    }

    const timerObj = setInterval(() => {
      const diff = differenceInSeconds(new Date(endTime), new Date());
      setTimeLeft(diff);
      
      if (diff <= 0) {
        clearInterval(timerObj);
        if (onEnd) onEnd();
      }
    }, 1000);

    return () => clearInterval(timerObj);
  }, [endTime, timeLeft, onEnd]);

  if (timeLeft <= 0) {
    return <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>Ended</span>;
  }

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <div style={{
      display: 'inline-flex',
      gap: '0.5rem',
      background: 'var(--surface-light)',
      padding: '0.5rem 1rem',
      borderRadius: 'var(--radius)',
      color: timeLeft < 300 ? 'var(--error)' : 'var(--secondary)', // Red if < 5 mins
      fontWeight: '600'
    }}>
      <span>{hours.toString().padStart(2, '0')}:</span>
      <span>{minutes.toString().padStart(2, '0')}:</span>
      <span>{seconds.toString().padStart(2, '0')}</span>
    </div>
  );
};

export default Timer;
