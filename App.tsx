import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ActivityIndicator } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import HomeScreen from './src/screens/homeScreen';
import LoginScreen from './src/screens/loginScreen';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <View style={appStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={appStyles.loadingText}>Carregando autenticação...</Text>
      </View>
    );
  }

  if (user) {
    return <HomeScreen userId={user.userId} />;
  } else {
    return <LoginScreen />;
  }
};

export default function App() {
  return (
    <AuthProvider>
      <View style={appStyles.container}>
        <AppContent />
      </View>
    </AuthProvider>
  );
}

const appStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  }
});