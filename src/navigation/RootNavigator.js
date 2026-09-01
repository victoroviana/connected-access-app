import { useMemo } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import BottomTabBar from '../components/BottomTabBar';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReleaseScreen from '../screens/ReleaseScreen';
import CoursesScreen from '../screens/CoursesScreen';
import HomeScreen from '../screens/HomeScreen';
import { navigationRef } from './navigationRef';
import { useTheme } from '../store/ThemeContext';

const Tab = createBottomTabNavigator();

const NOTIFICATIONS = 'Notificacoes';
const HOME = 'Home';
const RELEASE = 'Liberar';
const COURSES = 'Cursos';
const PROFILE = 'Perfil';

export default function RootNavigator() {
  const { palette } = useTheme();
  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: false,
      colors: {
        ...DefaultTheme.colors,
        primary: palette.primary,
        background: palette.background,
        card: palette.card,
        text: palette.text,
        border: palette.border,
      },
    }),
    [palette]
  );

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Tab.Navigator
        initialRouteName={HOME}
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <BottomTabBar {...props} />}
      >
        <Tab.Screen
          name={NOTIFICATIONS}
          component={NotificationsScreen}
          options={{
            title: 'Notificações',
            tabBarIcon: ({ color, size }) => <Ionicons name="notifications" size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name={COURSES}
          component={CoursesScreen}
          options={{
            title: COURSES,
            tabBarIcon: ({ color, size }) => <Ionicons name="book" size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name={HOME}
          component={HomeScreen}
          options={{
            title: HOME,
            tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name={RELEASE}
          component={ReleaseScreen}
          options={{
            title: RELEASE,
            tabBarIcon: ({ color, size }) => <Ionicons name="exit-outline" size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name={PROFILE}
          component={ProfileScreen}
          options={{
            title: PROFILE,
            tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
