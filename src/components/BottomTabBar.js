import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { spacing } from '../utils/theme';
import { useTheme } from '../store/ThemeContext';

const BAR_HEIGHT = 100;
const BASELINE_Y = 34;
const DEFAULT_TRANSLATION = 6;
const MAX_TRANSLATION = 14;
const HOME_ROUTE = 'Home';

function buildWavePath(cx, width, waveWidth, waveHeight) {
  const startX = 0;
  const endX = width;
  const bottomY = BASELINE_Y + BAR_HEIGHT;
  const halfWidth = waveWidth / 2;
  const waveStart = Math.max(startX, cx - halfWidth);
  const waveEnd = Math.min(endX, cx + halfWidth);
  const c1x = cx - halfWidth * 0.6;
  const c2x = cx - halfWidth * 0.35;
  const d1x = cx + halfWidth * 0.35;
  const d2x = cx + halfWidth * 0.6;
  const apexY = Math.max(12, BASELINE_Y - waveHeight);

  return `M ${startX} ${BASELINE_Y} L ${waveStart} ${BASELINE_Y}
    C ${c1x} ${BASELINE_Y}, ${c2x} ${apexY}, ${cx} ${apexY}
    C ${d1x} ${apexY}, ${d2x} ${BASELINE_Y}, ${waveEnd} ${BASELINE_Y}
    L ${endX} ${BASELINE_Y} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
}

const createStyles = (palette) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      backgroundColor: palette.background,
    },
    content: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'flex-end',
      paddingHorizontal: spacing(2.5),
      paddingBottom: spacing(1.25),
    },
    button: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconWrapper: {
      height: 40,
      justifyContent: 'center',
    },
    homeButton: {
      marginHorizontal: spacing(1),
    },
    homeIconWrapper: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: '#FFFFFF',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(15,23,42,0.08)',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: 'rgba(0,0,0,0.25)',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 6,
      marginBottom: spacing(0.25),
    },
    label: {
      marginTop: spacing(0.15),
      fontSize: 11,
      lineHeight: 13,
      maxWidth: 76,
      textAlign: 'center',
      color: '#C9DAFF',
      fontWeight: '600',
    },
    labelActive: {
      color: palette.text,
    },
  });

export default function BottomTabBar({ state, descriptors, navigation }) {
  const { palette } = useTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const insets = useSafeAreaInsets();
  const routes = useMemo(() => state.routes, [state.routes]);
  const [navWidth, setNavWidth] = useState(0);
  const [layoutKeys, setLayoutKeys] = useState({});
  const [wavePath, setWavePath] = useState('');
  const waveCenter = useRef(new Animated.Value(0)).current;
  const waveParamsRef = useRef({ width: 0, height: 0 });
  const translateRefs = useRef({});
  const buttonLayouts = useRef({});

  const ensureTranslate = useCallback((key) => {
    if (!translateRefs.current[key]) {
      translateRefs.current[key] = new Animated.Value(DEFAULT_TRANSLATION);
    }
    return translateRefs.current[key];
  }, []);

  const updateWave = useCallback(
    (initialLoad = false) => {
      const activeRoute = routes[state.index];
      const layout = buttonLayouts.current[activeRoute?.key ?? ''];
      if (!layout || navWidth === 0) {
        return;
      }

      const centerX = layout.x + layout.width / 2;
      const waveWidth = Math.max(layout.width + 48, 120);
      const waveHeight = Math.min(40, Math.max(24, layout.height * 0.7));
      const translateAmount = Math.min(MAX_TRANSLATION, Math.round(waveHeight * 0.55));
      waveParamsRef.current = { width: waveWidth, height: waveHeight };

      if (!initialLoad) {
        Animated.spring(waveCenter, {
          toValue: centerX,
          useNativeDriver: false,
          damping: 20,
          stiffness: 160,
          mass: 0.7,
        }).start();
      } else {
        waveCenter.setValue(centerX);
        setWavePath(buildWavePath(centerX, navWidth, waveWidth, waveHeight));
      }

      routes.forEach((route) => {
        const isActive = route.key === activeRoute.key;
        Animated.spring(ensureTranslate(route.key), {
          toValue: isActive ? -translateAmount : DEFAULT_TRANSLATION,
          useNativeDriver: true,
          damping: 20,
          stiffness: 170,
          mass: 0.7,
        }).start();
      });
    },
    [ensureTranslate, navWidth, routes, state.index, waveCenter]
  );

  useEffect(() => {
    const sub = waveCenter.addListener(({ value }) => {
      const { width, height } = waveParamsRef.current;
      if (!navWidth || !width || !height) {
        return;
      }
      setWavePath(buildWavePath(value, navWidth, width, height));
    });
    return () => waveCenter.removeListener(sub);
  }, [navWidth, waveCenter]);

  useEffect(() => {
    const allMeasured = routes.every((route) => layoutKeys[route.key]);
    if (allMeasured && navWidth > 0) {
      updateWave(true);
    }
  }, [layoutKeys, navWidth, routes, updateWave]);

  useEffect(() => {
    updateWave(false);
  }, [state.index, updateWave]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => updateWave(true));
    return () => subscription?.remove();
  }, [updateWave]);

  const safeBottom = Math.max(insets.bottom, spacing(1));

  return (
    <View
      style={[styles.wrapper, { paddingBottom: safeBottom }]}
      onLayout={(event) => setNavWidth(event.nativeEvent.layout.width)}
    >
      <Svg
        width={navWidth || 1}
        height={BAR_HEIGHT}
        viewBox={`0 0 ${navWidth || 1} ${BAR_HEIGHT}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path
          d={
            wavePath ||
            `M0 ${BASELINE_Y} L ${navWidth} ${BASELINE_Y} L ${navWidth} ${BAR_HEIGHT} L 0 ${BAR_HEIGHT} Z`
          }
          fill={palette.primary}
        />
      </Svg>
      <View style={styles.content}>
        {routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const isFocused = state.index === index;
          const label = descriptor.options.title ?? route.name;
          const isHome = route.name === HOME_ROUTE;
          const translate = ensureTranslate(route.key);

          return (
            <Animated.View
              key={route.key}
              style={{ flex: 1, alignItems: 'center', transform: [{ translateY: translate }] }}
              onLayout={(event) => {
                buttonLayouts.current[route.key] = event.nativeEvent.layout;
                setLayoutKeys((prev) => ({ ...prev, [route.key]: true }));
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={descriptor.options.tabBarAccessibilityLabel}
                testID={descriptor.options.tabBarTestID}
                style={[styles.button, isHome ? styles.homeButton : null]}
                onPress={() => {
                  const eventPress = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!eventPress.defaultPrevented && !isFocused) {
                    navigation.navigate(route.name);
                  }
                }}
                onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
              >
                <View style={isHome ? styles.homeIconWrapper : styles.iconWrapper}>
                  {descriptor.options.tabBarIcon ? (
                    descriptor.options.tabBarIcon({
                      focused: isFocused,
                      size: isHome ? 26 : 24,
                      color: isHome ? palette.primary : '#FFFFFF',
                    })
                  ) : (
                    <Ionicons name="ellipse" size={24} color={isHome ? palette.primary : '#FFFFFF'} />
                  )}
                </View>
                <Text numberOfLines={1} style={[styles.label, isFocused ? styles.labelActive : null]}>
                  {label}
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
