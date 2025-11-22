import React, { useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import NavBar from '../components/navbar';
import OcorrenciasScreen from './OcorrenciasScreen';
import TarefaDetalhesScreen from './TarefaDetalhesScreen';
import CriarTarefasScreen from './criarTarefaScreen';
import { Tarefa } from '../services/api';
import SincroniaScreen from './sincroniaScreen';
import UserScreen from './usuarioScreen';
import EditarTarefaScreen from './editarTarefaScreen';

interface HomeScreenProps {
  userId: number;
}

type ScreenState = {
  name: 'HomeScreen' | 'TarefaDetalhesScreen' | 'CriarTarefasScreen' | 'EditarTarefa';
  params?: any;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ userId }) => {
  const [currentTab, setCurrentTab] = useState('tab-ocorrencias');
  const [screenStack, setScreenStack] = useState<ScreenState[]>([
    { name: 'HomeScreen' }
  ]);
  const { width } = useWindowDimensions();

const currentScreen = screenStack[screenStack.length - 1] || { name: 'HomeScreen', params: {} };  

  const handleNavigate = (screenName: string, params?: any) => {
    setScreenStack(prev => [...prev, { name: screenName as any, params }]);
  };

  const handleGoBack = () => {
    if (screenStack.length > 1) {
      setScreenStack(prev => prev.slice(0, -1));
    }
  };

  const handleTarefaCriada = (novaTarefa: Tarefa) => {
    console.log('Nova tarefa criada:', novaTarefa);
  };
  
  const handleReturnToHome = () => {
      setScreenStack([{ name: 'HomeScreen' }]);
      setCurrentTab('tab-ocorrencias');
  };

  const renderTabContent = () => {
    switch (currentTab) {
      case 'tab-sincronia':
        return (
          <SincroniaScreen />
        );
      case 'tab-ocorrencias':
        return (
          <OcorrenciasScreen 
            userId={userId} 
            onNavigate={handleNavigate}
          />
        );
      case 'tab-duas-vias':
          return (
            <CriarTarefasScreen
              userId={userId}
              onGoBack={handleGoBack}
              onTarefaCriada={handleTarefaCriada}
            />
          );
      case 'tab-agente':
        return (
          <UserScreen userId={userId} onNavigate={handleNavigate}/>
        );
      default:
        return null;
    }
  };

  const renderContent = () => {
    if (currentScreen.name !== 'HomeScreen') {
      switch (currentScreen.name) {
        case 'TarefaDetalhesScreen':
          return (
            <TarefaDetalhesScreen
              tarefaId={currentScreen.params?.tarefaId}
              userId={currentScreen.params?.userId}
              tarefa={currentScreen.params?.tarefa}
              onGoBack={handleGoBack}
              onNavigate={handleNavigate}
              onTarefaDeletada={handleReturnToHome}
            />
          );
        case 'CriarTarefasScreen':
          return (
            <CriarTarefasScreen
              userId={userId}
              onGoBack={handleGoBack}
              onTarefaCriada={handleTarefaCriada}
            />
          );
        
        case 'EditarTarefa':
            const editarParams = currentScreen.params; 
            
            if (!editarParams || !editarParams.tarefa) {
                return <Text style={styles.pageContainer}>Erro ao carregar dados de edição.</Text>;
            }

            return (
                <EditarTarefaScreen
                    tarefa={editarParams.tarefa} 
                    onGoBack={handleGoBack} 
                    onTarefaAtualizada={editarParams.onTarefaAtualizada} 
                />
            );            
        default:
          return null;
      }
    }

    return renderTabContent();
  };

  return (
    <View style={styles.container}>
      {currentScreen.name === 'HomeScreen' && (
        <NavBar selectedTab={currentTab} onSelectTab={setCurrentTab} />
      )}
      <View style={styles.content}>
        {renderContent()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignSelf: 'center',
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default HomeScreen;