import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { useTheme } from '../src/constants/theme';
import { useSettingsStyles } from '../src/components/settings/settingsStyles';
import { SettingsHeader } from '../src/components/settings/SettingsHeader';
import { GeneralSection } from '../src/components/settings/GeneralSection';
import { SupportSection } from '../src/components/settings/SupportSection';
import { AboutSection } from '../src/components/settings/AboutSection';
import { DebugSection } from '../src/components/settings/DebugSection';
import { CustomDurationModal } from '../src/components/settings/CustomDurationModal';
import { LanguagePanel } from '../src/components/settings/LanguagePanel';
import { useFocusDuration } from '../src/components/settings/useFocusDuration';

export default function SettingsScreen() {
    const theme = useTheme();
    const styles = useSettingsStyles(theme);
    const language = useSettingsStore((s) => s.language);
    const setLanguage = useSettingsStore((s) => s.setLanguage);
    const duration = useFocusDuration();
    const [langPanelVisible, setLangPanelVisible] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <SettingsHeader />
            <ScrollView contentContainerStyle={styles.content}>
                <GeneralSection duration={duration} onOpenLanguage={() => setLangPanelVisible(true)} />
                <SupportSection />
                <AboutSection />
                <DebugSection duration={duration} />
            </ScrollView>
            <LanguagePanel
                visible={langPanelVisible}
                selected={language}
                onSelect={setLanguage}
                onClose={() => setLangPanelVisible(false)}
            />
            <CustomDurationModal
                visible={duration.customModalVisible}
                input={duration.customInput}
                error={duration.customError}
                onInputText={duration.handleCustomInputText}
                onConfirm={duration.handleConfirmCustom}
                onClose={() => duration.setCustomModalVisible(false)}
            />
        </SafeAreaView>
    );
}
