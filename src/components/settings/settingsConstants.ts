import type { FocusDuration, FocusSoundId } from '../../stores/useSettingsStore';

export const FOCUS_OPTIONS: { value: FocusDuration; labelKey: string }[] = [
    { value: 25, labelKey: 'settings.duration_25' },
    { value: 45, labelKey: 'settings.duration_45' },
    { value: 60, labelKey: 'settings.duration_60' },
];

export const FOCUS_SOUNDS: FocusSoundId[] = ['default', 'chime', 'bell', 'bird'];
