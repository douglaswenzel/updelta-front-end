import { StatusBar } from 'expo-status-bar';
import { ActivityIndicatorComponent, StyleSheet, Text, View } from 'react-native';
import HomeScreen from './src/screens/homeScreen';
import { useAuth, AuthProvider } from './src/context/AuthContext';
import LoginScreen from './src/screens/loginScreen';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicatorComponent size="large" color="#007AFF" />
        <Text>Carregando...</Text>
      </View>
    );
  }

  return user ? <HomeScreen /> : <LoginScreen />;
};


export default function App() {
  return (
    <View style={styles.container}>
      <HomeScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
