import { useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { hapticTap } from '../../utils/haptics';
import { useSettingsStore, type FocusDuration } from '../../stores/useSettingsStore';
import { useTimerStore } from '../../stores/useTimerStore';
import { FOCUS_OPTIONS } from './settingsConstants';

export interface FocusDurationControls {
    focusDuration: FocusDuration;
    customFocusDurations: number[];
    customModalVisible: boolean;
    customInput: string;
    customError: string | null;
    setCustomInput: (value: string) => void;
    setCustomModalVisible: (visible: boolean) => void;
    handleCustomInputText: (value: string) => void;
    handleSetFocusDuration: (value: FocusDuration) => void;
    handleOpenCustomModal: () => void;
    handleConfirmCustom: () => void;
    handleRemoveCustom: (minutes: number) => void;
}

export function useFocusDuration(): FocusDurationControls {
    const { t } = useTranslation();
    const focusDuration = useSettingsStore((s) => s.focusDuration);
    const customFocusDurations = useSettingsStore((s) => s.customFocusDurations);
    const setFocusDuration = useSettingsStore((s) => s.setFocusDuration);
    const addCustomDuration = useSettingsStore((s) => s.addCustomDuration);
    const removeCustomDuration = useSettingsStore((s) => s.removeCustomDuration);
    const status = useTimerStore((s) => s.status);
    const setPhase = useTimerStore((s) => s.setPhase);
    const [customModalVisible, setCustomModalVisible] = useState(false);
    const [customInput, setCustomInput] = useState('');
    const [customError, setCustomError] = useState<string | null>(null);

    const handleCustomInputText = (v: string) => {
        setCustomInput(v.replace(/[^0-9]/g, ''));
        if (customError) setCustomError(null);
    };

    const handleSetFocusDuration = (value: FocusDuration) => {
        if (value === focusDuration) return;
        hapticTap();

        if (status !== 'idle' && status !== 'completed') {
            Alert.alert(
                t('settings.timer_not_finished_title'),
                t('settings.timer_not_finished_desc'),
                [
                    { text: t('common.cancel'), style: 'cancel' },
                    {
                        text: t('settings.yes_set'),
                        onPress: () => {
                            setFocusDuration(value);
                            setPhase('work');
                        },
                    },
                ]
            );
        } else {
            setFocusDuration(value);
            setPhase('work');
        }
    };

    const handleOpenCustomModal = () => {
        setCustomInput('');
        setCustomError(null);
        setCustomModalVisible(true);
    };

    const handleConfirmCustom = () => {
        const raw = customInput.trim().replace(',', '.');
        const num = Math.round(Number(raw));
        if (!raw || Number.isNaN(num)) {
            setCustomError(t('settings.custom_error_min'));
            return;
        }
        if (num < 5) {
            setCustomError(t('settings.custom_error_min'));
            return;
        }
        if (num > 180) {
            setCustomError(t('settings.custom_error_max'));
            return;
        }
        const presetVals = FOCUS_OPTIONS.map((o) => Math.round(o.value));
        if (presetVals.includes(num) || customFocusDurations.includes(num)) {
            setCustomError(t('settings.custom_error_exists'));
            return;
        }
        if (customFocusDurations.length >= 10) {
            setCustomError(t('settings.custom_error_limit'));
            return;
        }
        const ok = addCustomDuration(num);
        if (!ok) {
            setCustomError(t('settings.custom_error_exists'));
            return;
        }
        setCustomModalVisible(false);
        setCustomInput('');
        setCustomError(null);
        handleSetFocusDuration(num);
    };

    const handleRemoveCustom = (minutes: number) => {
        Alert.alert(
            t('settings.custom_remove_title'),
            t('settings.custom_remove_desc', { minutes: String(minutes) }),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('settings.custom_remove'),
                    style: 'destructive',
                    onPress: () => removeCustomDuration(minutes),
                },
            ]
        );
    };

    return {
        focusDuration,
        customFocusDurations,
        customModalVisible,
        customInput,
        customError,
        setCustomInput,
        setCustomModalVisible,
        handleCustomInputText,
        handleSetFocusDuration,
        handleOpenCustomModal,
        handleConfirmCustom,
        handleRemoveCustom,
    };
}
