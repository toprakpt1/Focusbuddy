import { useEffect } from 'react';
import { useTimerStore } from '../stores/useTimerStore';

export const usePomodoro = () => {
    const timer = useTimerStore();

    // Timer tick effect
    useEffect(() => {
        if (timer.status !== 'running') return;

        const interval = setInterval(() => {
            timer.tick();
        }, 1000);

        return () => clearInterval(interval);
    }, [timer.status]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgress = (): number => {
        return 1 - timer.timeLeft / timer.totalTime;
    };

    return {
        ...timer,
        formatTime,
        getProgress,
    };
};
