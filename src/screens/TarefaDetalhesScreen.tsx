import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Tarefa, UpdateTaskData } from '../services/api';
import { authService } from '../services/api';

interface TarefaDetalhesScreenProps {
  tarefaId: number;
  userId: number;
  tarefa: Tarefa;
  onGoBack: () => void;
  onNavigate: (screen: string, params?: any) => void; 
  onTarefaAtualizada?: (tarefaAtualizada: Tarefa) => void;
  onTarefaDeletada?: (tarefaId: number) => void; 
}

const TarefaDetalhesScreen: React.FC<TarefaDetalhesScreenProps> = ({
  tarefaId,
  userId,
  tarefa,
  onGoBack,
  onNavigate,
  onTarefaAtualizada,
  onTarefaDeletada,
}) => {
  const [loading, setLoading] = useState(false);
  const [tarefaAtual, setTarefaAtual] = useState<Tarefa>(tarefa);
  const [isModalVisible, setIsModalVisible] = useState(false); 


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finalizado':
        return '#4CAF50';
      case 'andamento':
        return '#FF9800';
      case 'pendente':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'finalizado':
        return 'Finalizada';
      case 'andamento':
        return 'Em Andamento';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };
  
  const handleLocalTarefaAtualizada = (tarefaAtualizada: Tarefa) => {
    setTarefaAtual(tarefaAtualizada);
    if (onTarefaAtualizada) {
      onTarefaAtualizada(tarefaAtualizada);
    }
  };

  const atualizarStatusTarefa = async (novoStatus: string) => {
    setLoading(true);
    try {
      const updates: UpdateTaskData = { status: novoStatus };
      const tarefaAtualizada = await authService.updateTask(tarefaId, updates);
      
      if (tarefaAtualizada) {
        handleLocalTarefaAtualizada(tarefaAtualizada); 
        Alert.alert('Sucesso', `Tarefa marcada como ${getStatusText(novoStatus)}!`);
      } else {
        Alert.alert('Erro', 'Não foi possível atualizar a tarefa.');
      }
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
      Alert.alert('Erro', 'Erro ao atualizar tarefa. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleIniciarTarefa = () => {
    atualizarStatusTarefa('andamento');
  };

  const handleFinalizarTarefa = () => {
    atualizarStatusTarefa('finalizado');
  };

  const executarDeletarTarefa = async () => {
    setIsModalVisible(false);
    setLoading(true);
    let sucesso = false;

    try {
        sucesso = await authService.deleteTask(tarefaId); 
    } catch (error) {
        console.error('ERRO CRÍTICO DE CONEXÃO/API: ', error);
        Alert.alert('Erro de Conexão', 'Não foi possível se conectar à API ou ocorreu uma falha inesperada.');
    } 
    
    if (sucesso) {
        Alert.alert('Sucesso', 'Tarefa deletada com sucesso.');
        
        if (onTarefaDeletada) {
            onTarefaDeletada(tarefaId);
        }
        
        onGoBack(); 
    } else {
        Alert.alert('Erro', 'Não foi possível deletar a tarefa. Tente novamente.');
    }

    setLoading(false);
  };
    
  const handleDeletarTarefa = () => {
    setIsModalVisible(true);
  };

  const renderPrimaryActionButton = () => {
    if (loading) {
        return <ActivityIndicator size="large" color="#007AFF" style={{marginVertical: 10}} />;
    }
    if (tarefaAtual.status === 'pendente') {
      return (
        <TouchableOpacity 
          style={[styles.button, styles.successButton]}
          onPress={handleIniciarTarefa}
          disabled={loading}
        >
          <Text style={styles.successButtonText}>Iniciar Tarefa</Text>
        </TouchableOpacity>
      );
    } 
    
    if (tarefaAtual.status === 'andamento') {
      return (
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]}
          onPress={handleFinalizarTarefa}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>Finalizar Tarefa</Text>
        </TouchableOpacity>
      );
    }
    
    return null;
  };

  const handleEditarTarefa = () => {
    onNavigate('EditarTarefa', {
      tarefa: tarefaAtual, 
      onTarefaAtualizada: handleLocalTarefaAtualizada,
      onGoBack: onGoBack,
    });
  };

  const ConfirmationModal = () => (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isModalVisible}
      onRequestClose={() => {
        setIsModalVisible(false);
      }}
    >
      <View style={modalStyles.centeredView}>
        <View style={modalStyles.modalView}>
          <Text style={modalStyles.modalTitle}>Confirmar Exclusão</Text>
          <Text style={modalStyles.modalText}>
            Tem certeza de que deseja deletar a tarefa: **{tarefaAtual.titulo}**?
            Esta ação é permanente e não pode ser desfeita.
          </Text>
          
          <View style={modalStyles.buttonContainer}>
            <TouchableOpacity
              style={[modalStyles.button, modalStyles.buttonCancel]}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={modalStyles.textStyle}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[modalStyles.button, modalStyles.buttonDelete]}
              onPress={executarDeletarTarefa}
              disabled={loading}
            >
              <Text style={modalStyles.textStyle}>Sim, Deletar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <ConfirmationModal />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={onGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes da Tarefa</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.titulo}>{tarefaAtual.titulo}</Text>
          
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(tarefaAtual.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusText(tarefaAtual.status)}
              </Text>
            </View>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Descrição</Text>
            <Text style={styles.descricao}>{tarefaAtual.descricao}</Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Atribuído para</Text>
            <Text style={styles.infoText}>
              {tarefaAtual.atribuido === 1 ? 'Amanda Andrade' : 'Franciele Santos'}
            </Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>ID da Tarefa</Text>
            <Text style={styles.infoText}>#{tarefaAtual.taskId}</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          
          {renderPrimaryActionButton()}

          <TouchableOpacity 
            style={[styles.button, styles.dangerButton]}
            onPress={handleDeletarTarefa}
            disabled={loading}
          >
            <Text style={styles.dangerButtonText}>Deletar Tarefa</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.secondaryButton]}
            onPress={handleEditarTarefa}
            disabled={loading}
          >
            <Text style={styles.secondaryButtonText}>Editar Detalhes</Text>
          </TouchableOpacity>
          
        </View>
      </ScrollView>
    </View>
  );
};

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '85%',
  },
  modalTitle: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  modalText: {
    marginBottom: 25,
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  button: {
    borderRadius: 8,
    padding: 12,
    elevation: 2,
    flex: 1,
    marginHorizontal: 5,
  },
  buttonCancel: {
    backgroundColor: '#6c757d',
  },
  buttonDelete: {
    backgroundColor: '#dc3545',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    backButton: {
        padding: 8,
    },
    backButtonText: {
        fontSize: 16,
        color: '#007AFF',
        fontWeight: '500',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    placeholder: {
        width: 60,
    },
    content: {
        flex: 1,
    },
    card: {
        backgroundColor: '#fff',
        margin: 16,
        padding: 20,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    titulo: {
        fontSize: 24,
        fontWeight: '600',
        color: '#333',
        marginBottom: 16,
        textAlign: 'center',
    },
    statusContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: 120,
    },
    statusText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    infoSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    descricao: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
    },
    infoText: {
        fontSize: 16,
        color: '#666',
    },
    actionsContainer: {
        padding: 16,
        gap: 12,
    },
    button: {
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 50,
    },
    primaryButton: {
        backgroundColor: '#007AFF',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#6c757d',
    },
    secondaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    successButton: {
        backgroundColor: '#28a745',
    },
    successButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    dangerButton: {
        backgroundColor: '#dc3545', 
        borderWidth: 1,
        borderColor: '#dc3545',
    },
    dangerButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default TarefaDetalhesScreen;