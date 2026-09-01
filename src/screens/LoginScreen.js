import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import { radius, spacing } from '../utils/theme';

const SollusLogo = require('../../static/images/sollus.png');
const BIOMETRY_KEY = 'biometryConsent';

export default function LoginScreen() {
  const { palette, mode, toggleTheme } = useTheme();
  const { login } = useAuth();
  const styles = themedStyles(palette);
  const [schoolCode, setSchoolCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [biometryAvailable, setBiometryAvailable] = useState(false);
  const [biometryEnabled, setBiometryEnabled] = useState(false);

  const lift = useRef(new Animated.Value(0)).current;
  const accentFloat = useRef(new Animated.Value(0)).current;
  const schoolPulse = useRef(new Animated.Value(0)).current;
  const savedCredsRef = useRef({ schoolCode: '', username: '', password: '' });
  const autoBiometryRef = useRef(false);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const entries = await AsyncStorage.multiGet(['schoolCode', 'username', 'password', BIOMETRY_KEY]);
        entries.forEach(([key, value]) => {
          if (value == null) return;
          if (key === 'schoolCode') setSchoolCode(value);
          if (key === 'username') setUsername(value);
          if (key === 'password') setPassword(value);
          if (key === BIOMETRY_KEY) setBiometryEnabled(value === 'enabled');
          savedCredsRef.current[key] = value;
        });

        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = compatible ? await LocalAuthentication.isEnrolledAsync() : false;
        setBiometryAvailable(!!enrolled);
      } catch (e) {
        // ignore
      }
    };
    loadSaved();
  }, []);

  useEffect(() => {
    if (autoBiometryRef.current || !biometryEnabled || !biometryAvailable || loading) {
      return;
    }
    const { schoolCode: savedSchool, username: savedUser, password: savedPass } = savedCredsRef.current;
    if (!savedSchool || !savedUser || !savedPass) {
      return;
    }

    autoBiometryRef.current = true;
    const run = async () => {
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Entrar com biometria',
          fallbackLabel: 'Usar senha',
        });
        if (!result.success) {
          return;
        }
        setLoading(true);
        setError('');
        await login({ login: savedUser, password: savedPass, schoolCode: savedSchool });
      } catch (err) {
        setError(err.message ?? 'Não foi possível autenticar com biometria.');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [biometryAvailable, biometryEnabled, loading, login]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      const height = event?.endCoordinates?.height ?? 240;
      Animated.spring(lift, {
        toValue: -Math.min(height * 0.55, 220),
        damping: 20,
        stiffness: 180,
        useNativeDriver: true,
      }).start();
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      Animated.spring(lift, {
        toValue: 0,
        damping: 20,
        stiffness: 150,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [lift]);

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(accentFloat, {
          toValue: 1,
          duration: 3600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(accentFloat, {
          toValue: 0,
          duration: 3600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    floatLoop.start();
    return () => floatLoop.stop();
  }, [accentFloat]);

  useEffect(() => {
    const schoolLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(schoolPulse, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(schoolPulse, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    schoolLoop.start();
    return () => schoolLoop.stop();
  }, [schoolPulse]);

  const handleSubmit = async () => {
    if (loading) {
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login({ login: username.trim(), password, schoolCode: schoolCode.trim() });
      if (remember) {
        await AsyncStorage.multiSet([
          ['schoolCode', schoolCode.trim()],
          ['username', username.trim()],
          ['password', password],
        ]);
        savedCredsRef.current = { schoolCode: schoolCode.trim(), username: username.trim(), password };
      } else {
        await AsyncStorage.multiRemove(['schoolCode', 'username', 'password']);
        savedCredsRef.current = { schoolCode: '', username: '', password: '' };
      }
    } catch (err) {
      setError(err.message ?? 'Não foi possível autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const themeIcon = mode === 'light' ? 'moon' : 'sunny';
  const themeLabel = mode === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro';

  const schoolGlow = schoolPulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const schoolWave = schoolPulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.15] });
  const backdropPrimaryShift = accentFloat.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  const backdropSecondaryShift = accentFloat.interpolate({ inputRange: [0, 1], outputRange: [20, -14] });

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={styles.backgroundDecor} pointerEvents="none">
        <Animated.View
          style={[styles.circle, styles.circlePrimary, { transform: [{ translateY: backdropPrimaryShift }] }]}
        />
        <Animated.View
          style={[styles.circle, styles.circleSecondary, { transform: [{ translateY: backdropSecondaryShift }] }]}
        />
      </View>
      <StatusBar barStyle={mode === 'light' ? 'dark-content' : 'light-content'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
          <Animated.View style={[styles.formWrapper, { transform: [{ translateY: lift }] }]}> 
            <View style={styles.themeRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={themeLabel}
                onPress={toggleTheme}
                style={styles.themeToggle}
              >
                <Ionicons name={themeIcon} size={18} color={palette.text} />
              </Pressable>
            </View>

            <View style={styles.formCard}>
              <View style={styles.schoolBanner}>
                <Animated.View
                  style={[styles.schoolGlow, { opacity: schoolGlow, transform: [{ scaleX: schoolWave }] }]}
                />
                <Ionicons name="school" size={16} color="#FFFFFF" />
                <Text style={styles.schoolText}>Modo Escola</Text>
              </View>

              <Image source={SollusLogo} style={styles.logo} resizeMode="contain" />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Código da escola</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: demo"
                  placeholderTextColor={palette.muted}
                  value={schoolCode}
                  onChangeText={setSchoolCode}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Usuário</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ex: 26997"
                  placeholderTextColor={palette.muted}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  keyboardType="number-pad"
                  returnKeyType="next"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Senha</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={[styles.input, styles.inputWithIcon]}
                    placeholder="Digite sua senha"
                    placeholderTextColor={palette.muted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    returnKeyType="done"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.inputIcon}
                    hitSlop={8}
                  >
                    <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color={palette.muted} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.rememberRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: remember }}
                  onPress={() => setRemember((prev) => !prev)}
                  style={styles.rememberBox}
                >
                  <View style={[styles.rememberCheck, remember && styles.rememberCheckActive]}>
                    {remember ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                  </View>
                  <Text style={styles.rememberText}>Salvar dados</Text>
                </Pressable>
              </View>

              <Pressable style={[styles.button, loading && styles.buttonBusy]} onPress={handleSubmit} disabled={loading}>
                <Text style={styles.buttonText}>{loading ? 'Validando...' : 'Entrar'}</Text>
              </Pressable>

            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const themedStyles = (palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    flex: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      padding: spacing(3),
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      justifyContent: 'center',
      minHeight: '100%',
    },
    backgroundDecor: {
      ...StyleSheet.absoluteFillObject,
      overflow: 'hidden',
    },
    circle: {
      position: 'absolute',
      borderRadius: 999,
      opacity: 0.08,
    },
    circlePrimary: {
      width: 280,
      height: 280,
      right: -120,
      top: -60,
      backgroundColor: palette.primary,
    },
    circleSecondary: {
      width: 220,
      height: 220,
      left: -90,
      bottom: 20,
      backgroundColor: palette.info,
    },
    formWrapper: {
      width: '100%',
      gap: spacing(1.5),
      zIndex: 1,
    },
    themeRow: {
      width: '100%',
      alignItems: 'flex-end',
    },
    themeToggle: {
      width: 40,
      height: 40,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      backgroundColor: palette.card,
      shadowColor: 'rgba(0,0,0,0.2)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 6,
      elevation: 3,
    },
    formCard: {
      borderRadius: radius.lg,
      padding: spacing(3),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.border,
      gap: spacing(1),
      shadowColor: 'rgba(15,23,42,0.15)',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.2,
      shadowRadius: 18,
      elevation: 5,
      backgroundColor: palette.card,
    },
    schoolBanner: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing(0.5),
      backgroundColor: palette.primary,
      paddingVertical: spacing(0.4),
      paddingHorizontal: spacing(1.1),
      borderRadius: radius.pill,
      overflow: 'hidden',
      marginBottom: spacing(1),
    },
    schoolGlow: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: radius.pill,
    },
    schoolText: {
      color: '#FFFFFF',
      fontWeight: '700',
      letterSpacing: 1,
      fontSize: 13,
    },
    logo: {
      width: 280,
      height: 90,
      alignSelf: 'center',
    },
    fieldGroup: {
      gap: spacing(0.4),
    },
    fieldLabel: {
      fontWeight: '600',
      color: palette.text,
      fontSize: 13,
    },
    input: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing(1.5),
      paddingVertical: spacing(1.2),
      color: palette.text,
      backgroundColor: palette.background,
    },
    inputRow: {
      position: 'relative',
      justifyContent: 'center',
    },
    inputWithIcon: {
      paddingRight: spacing(4.5),
    },
    inputIcon: {
      position: 'absolute',
      right: spacing(1.25),
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      width: 32,
    },
    error: {
      color: palette.danger,
      textAlign: 'center',
      fontWeight: '600',
    },
    button: {
      marginTop: spacing(1),
      borderRadius: radius.md,
      paddingVertical: spacing(1.4),
      alignItems: 'center',
      backgroundColor: palette.primary,
      flexDirection: 'row',
      justifyContent: 'center',
    },
    buttonBusy: {
      opacity: 0.85,
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 16,
    },
    rememberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing(1),
      marginBottom: spacing(0.5),
    },
    rememberBox: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rememberCheck: {
      width: 20,
      height: 20,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: palette.border,
      marginRight: spacing(0.75),
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.card,
    },
    rememberCheckActive: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    rememberText: {
      color: palette.text,
      fontWeight: '600',
    },
  });
