import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { TriangleAlert } from 'lucide-react-native';
import { Text } from './ui/Text';
import { Button } from './ui/Button';
import { useTheme } from '../constants/theme';
import { toError } from '../utils/errorReport';

interface AppErrorBoundaryProps {
    children: React.ReactNode;
}

interface AppErrorBoundaryState {
    error?: Error;
}

// Beyaz ekran yerine tekrar-dene ekranı gösterir.
// Timer/store state'i korunur — retry sadece render ağacını sıfırlar.
export class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
    state: AppErrorBoundaryState = {};

    static getDerivedStateFromError(thrown: unknown): AppErrorBoundaryState {
        return { error: toError(thrown) };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo): void {
        console.warn('[error-boundary]', toError(error).message, info.componentStack);
    }

    private handleRetry = (): void => {
        this.setState({ error: undefined });
    };

    render(): React.ReactNode {
        if (this.state.error) {
            return <ErrorFallback error={this.state.error} onRetry={this.handleRetry} />;
        }
        return this.props.children;
    }
}

function ErrorFallback({ error, onRetry }: { error: Error; onRetry: () => void }) {
    const theme = useTheme();
    const { t } = useTranslation();
    const styles = React.useMemo(
        () =>
            StyleSheet.create({
                container: { flex: 1, backgroundColor: theme.colors.backgrounds.main },
                content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
                iconWrap: {
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    backgroundColor: theme.colors.backgrounds.subtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                debug: { maxHeight: 120 },
                button: { width: '100%', marginTop: 8 },
            }),
        [theme]
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconWrap}>
                    <TriangleAlert size={28} color={theme.colors.accents.warning} />
                </View>
                <Text size="xxl" weight="bold" align="center">
                    {t('error.title')}
                </Text>
                <Text size="md" color={theme.colors.text.secondary} align="center">
                    {t('error.message')}
                </Text>
                {__DEV__ && (
                    <Text size="sm" color={theme.colors.text.secondary} align="center" style={styles.debug}>
                        {error.message}
                    </Text>
                )}
                <Button label={t('error.retry')} onPress={onRetry} size="lg" centerLabel style={styles.button} />
            </View>
        </SafeAreaView>
    );
}
