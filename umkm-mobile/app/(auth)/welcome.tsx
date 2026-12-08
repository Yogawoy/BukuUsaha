import React from 'react';
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Sprout } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../../lib/tokens';

const WELCOME_BG = require('../../assets/images/welcome-bg.jpg');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <ImageBackground
        source={WELCOME_BG}
        resizeMode="cover"
        style={styles.backgroundImage}
      >
        <SafeAreaView
          edges={['top', 'bottom']}
          style={styles.safeContent}
        >
          {/* Top Block: Positioned cleanly in the upper open sky */}
          <View style={styles.topBlock}>
            <View style={styles.brandRow}>
              <Sprout size={24} color={COLORS.brandPrimary} strokeWidth={2.2} />
              <Text style={styles.brandText}>BukuUsaha</Text>
            </View>

            <Text style={styles.headline}>
              {'Kendalikan\nKeuangan Usahamu'}
            </Text>
          </View>

          {/* Bottom Block: Single primary CTA over the warm terrace floor */}
          <View style={styles.bottomBlock}>
            <Pressable
              onPress={() => router.push('/(auth)/onboarding')}
              accessibilityRole="button"
              accessibilityLabel="Mulai Sekarang"
            >
              {({ pressed }) => (
                <View
                  className="rounded-[12px]"
                  style={[
                    styles.ctaButton,
                    {
                      backgroundColor: pressed
                        ? COLORS.brandDark
                        : COLORS.brandPrimary,
                    },
                  ]}
                >
                  <Text style={styles.ctaText}>Mulai Sekarang</Text>
                  <ArrowRight size={18} color={COLORS.white} strokeWidth={2.2} />
                </View>
              )}
            </Pressable>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E9EEF0',
  },
  backgroundImage: {
    flex: 1,
  },
  safeContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  topBlock: {
    paddingTop: 18,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    lineHeight: 24,
    color: '#0F172A',
  },
  headline: {
    marginTop: 20,
    fontFamily: FONTS.bold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: '#0F172A',
  },
  bottomBlock: {
    paddingBottom: 12,
  },
  ctaButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: '#FFFFFF',
  },
});
