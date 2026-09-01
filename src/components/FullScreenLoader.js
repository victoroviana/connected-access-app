import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../store/ThemeContext';

const boardColor = '#0F172A';
const chalkColor = '#E0F2FE';
const bookBlue = '#1D4ED8';
const bookLight = '#EEF2FF';

export default function FullScreenLoader() {
  const { palette, mode } = useTheme();
  const pageFlip = useRef(new Animated.Value(0)).current;
  const chalkSlide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pageLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pageFlip, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pageFlip, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const chalkLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(chalkSlide, {
          toValue: 1,
          duration: 2600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(chalkSlide, {
          toValue: 0,
          duration: 2600,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );

    pageLoop.start();
    chalkLoop.start();

    return () => {
      pageLoop.stop();
      chalkLoop.stop();
    };
  }, [pageFlip, chalkSlide]);

  const pageRotate = pageFlip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-150deg'] });
  const pageShift = pageFlip.interpolate({ inputRange: [0, 1], outputRange: [0, 24] });
  const pageLift = pageFlip.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const chalkOffset = chalkSlide.interpolate({ inputRange: [0, 1], outputRange: [-45, 45] });
  const chalkReverse = chalkSlide.interpolate({ inputRange: [0, 1], outputRange: [35, -35] });

  return (
    <View style={[styles.overlay, { backgroundColor: mode === 'dark' ? 'rgba(2,6,23,0.92)' : 'rgba(255,255,255,0.95)' }] }>
      <View style={styles.scene}>
        <View style={styles.board}>
          <Animated.View style={[styles.chalkLine, { transform: [{ translateX: chalkOffset }] }]} />
          <Animated.View style={[styles.chalkLine, styles.chalkLineSmall, { transform: [{ translateX: chalkReverse }] }]} />
        </View>

        <View style={styles.book}>
          <View style={[styles.bookPage, styles.leftPage]} />
          <View style={[styles.bookPage, styles.rightPage]} />
          <Animated.View
            style={[styles.turningPage, { transform: [{ perspective: 600 }, { rotateY: pageRotate }, { translateX: pageShift }, { translateY: pageLift }] }]}
          />
        </View>
      </View>
      <Text style={[styles.label, { color: palette.text }]}>Organizando a sala e abrindo o caderno...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    zIndex: 999,
  },
  scene: {
    alignItems: 'center',
    gap: 20,
  },
  board: {
    width: 220,
    height: 110,
    borderRadius: 16,
    backgroundColor: boardColor,
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderWidth: 6,
    borderColor: '#2F3E66',
  },
  chalkLine: {
    width: '100%',
    height: 6,
    borderRadius: 4,
    backgroundColor: chalkColor,
    marginVertical: 6,
    opacity: 0.8,
  },
  chalkLineSmall: {
    width: 90,
    alignSelf: 'flex-end',
    opacity: 0.5,
  },
  book: {
    flexDirection: 'row',
    width: 200,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: 'rgba(0,0,0,0.18)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 6,
  },
  bookPage: {
    flex: 1,
    backgroundColor: bookLight,
  },
  leftPage: {
    borderRightWidth: 2,
    borderRightColor: '#E2E8F0',
  },
  rightPage: {
    borderLeftWidth: 2,
    borderLeftColor: '#E2E8F0',
  },
  turningPage: {
    position: 'absolute',
    width: '50%',
    height: '100%',
    backgroundColor: bookBlue,
    right: '25%',
    opacity: 0.9,
  },
  label: {
    marginTop: 32,
    fontWeight: '600',
    textAlign: 'center',
  },
});


