import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  Appearance,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BORDER_RADIUS,
  DARK_COLORS,
  FONT_SIZES,
  LIGHT_COLORS,
  SPACING,
  ThemeColors,
} from '../constants/theme';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
  resetCount: number;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: null,
      resetCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error.message || 'Beklenmeyen bir çalışma zamanı hatası meydana geldi.',
    };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Hata durumu kullanıcı dostu kurtarma ekranına yönlendirilir
  }

  private handleRestart = (): void => {
    this.setState((prev) => ({
      hasError: false,
      errorMessage: null,
      resetCount: prev.resetCount + 1,
    }));
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return (
        <React.Fragment key={this.state.resetCount}>
          {this.props.children}
        </React.Fragment>
      );
    }

    const theme: ThemeColors =
      Appearance.getColorScheme() === 'dark' ? DARK_COLORS : LIGHT_COLORS;

    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: theme.error }]}>
            <Text style={[styles.badgeText, { color: theme.buttonText }]}>!</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Bir hata oluştu</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Uygulama beklenmeyen bir durumla karşılaştı. Aşağıdaki butona dokunarak
            uygulamayı yeniden başlatabilirsiniz.
          </Text>
          {this.state.errorMessage ? (
            <View
              style={[
                styles.detailBox,
                { backgroundColor: theme.background, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.detailText, { color: theme.textSecondary }]} numberOfLines={3}>
                {this.state.errorMessage}
              </Text>
            </View>
          ) : null}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={this.handleRestart}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Uygulamayı Yeniden Başlat
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badgeText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  detailBox: {
    width: '100%',
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  detailText: {
    fontSize: FONT_SIZES.xs,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
