import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

type ApiStatus = 'loading' | 'up' | 'down';

const SincroniaScreen: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const API_URL = 'http://localhost:3000/health';

    const checkApiHealth = async () => {
      try {
        const response = await fetch(API_URL);

        if (response.ok) {
          setApiStatus('up');
          setError(null);
        } else {
          setApiStatus('down');
          setError(`Erro HTTP: ${response.status} - ${response.statusText}`);
        }
      } catch (err) {
        setApiStatus('down');
        setError(`Erro de Rede: ${(err as Error).message}`);
      }
    };

    checkApiHealth();
  }, []);

  const getStatusDisplay = () => {
    let message: string;
    let color: string;

    switch (apiStatus) {
      case 'loading':
        message = 'Verificando estado da API...';
        color = 'gray';
        break;
      case 'up':
        message = 'API está Ativa (Status OK)';
        color = 'green';
        break;
      case 'down':
        message = 'API está Inativa (Erro)';
        color = 'red';
        break;
    }

    return (
      <View style={styles.statusContainer}>
        {apiStatus === 'loading' && <ActivityIndicator size="small" color="gray" style={styles.spinner} />}
        <Text style={[styles.statusText, { color }]}>
          {message}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {getStatusDisplay()}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Detalhes do Erro:</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  spinner: {
    marginRight: 10,
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  errorBox: {
    borderWidth: 1,
    borderColor: 'red',
    padding: 10,
    marginTop: 20,
    borderRadius: 5,
    backgroundColor: '#fee',
    width: '100%',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default SincroniaScreen;