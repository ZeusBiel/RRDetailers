import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { enableScreens } from 'react-native-screens';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { RootStackParamList } from './src/navigationTypes';
import { ClientFormScreen } from './src/screens/ClientFormScreen';
import { ClientsScreen } from './src/screens/ClientsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ServicesCatalogScreen } from './src/screens/ServicesCatalogScreen';

enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#080f1f',
  },
};

const Navigator = () => {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#22c55e" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={AppTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0b1224' },
          headerTintColor: '#e2e8f0',
          headerTitleStyle: { fontWeight: '900' },
          contentStyle: { backgroundColor: '#080f1f' },
          headerShadowVisible: false,
          headerBackVisible: true,
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Clients" component={ClientsScreen} options={{ headerShown: false }} />
            <Stack.Screen
              name="ClientForm"
              component={ClientFormScreen}
              options={({ route, navigation }) => ({
                title: route.params?.client ? 'Editar cliente' : 'Novo cliente',
                headerBackVisible: true,
                headerLeft: () => (
                  <TouchableOpacity onPress={navigation.goBack} style={{ paddingHorizontal: 12 }}>
                    <Text
                      style={{
                        color: '#e2e8f0',
                        fontWeight: '900',
                        fontSize: 20,
                        includeFontPadding: false,
                      }}
                    >
                      ←
                    </Text>
                  </TouchableOpacity>
                ),
              })}
            />
            <Stack.Screen
              name="Services"
              component={ServicesCatalogScreen}
              options={({ navigation }) => ({
                title: 'Serviços disponíveis',
                headerBackVisible: true,
                headerLeft: () => (
                  <TouchableOpacity onPress={navigation.goBack} style={{ paddingHorizontal: 12 }}>
                    <Text
                      style={{
                        color: '#e2e8f0',
                        fontWeight: '900',
                        fontSize: 20,
                        includeFontPadding: false,
                      }}
                    >
                      ←
                    </Text>
                  </TouchableOpacity>
                ),
              })}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Navigator />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0b1224',
  },
});
