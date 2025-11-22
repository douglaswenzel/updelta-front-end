import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Tarefa } from '../services/api'; 
import { authService } from '../services/api';

type TaskFilter = 'all' | 'pendente' | 'finalizado'; 

interface OcorrenciasScreenProps {
  userId: number;
  onNavigate: (screen: string, params?: any) => void;
}

const OcorrenciasScreen: React.FC<OcorrenciasScreenProps> = ({ userId, onNavigate }) => {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [loading, setLoading] = useState(true); 
  const [deleting, setDeleting] = useState<number | null>(null);
  const [filter, setFilter] = useState<TaskFilter>('all'); 

  useEffect(() => {
    fetchTarefas();
  }, []);

  const fetchTarefas = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/tarefas'); 
      
      if (!response.ok) {
        throw new Error('Erro ao buscar tarefas');
      }

      const data: Tarefa[] = await response.json();
      setTarefas(data);
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as tarefas');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (tarefaId: number) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja deletar a Tarefa #${tarefaId} permanentemente?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: async () => {
            setDeleting(tarefaId);
            try {
              const sucesso = await authService.deleteTask(tarefaId); 

              if (sucesso) {
                setTarefas(prev => prev.filter(t => t.taskId !== tarefaId));
                Alert.alert('Sucesso', `Tarefa deletada com sucesso!`);
              } else {
                Alert.alert('Erro', 'Não foi possível deletar a tarefa. A API pode ter rejeitado a requisição.');
              }
            } catch (error) {
              console.error('Erro ao deletar tarefa:', error);
              Alert.alert('Erro', 'Falha na comunicação com o servidor.');
            } finally {
              setDeleting(null);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'finalizado':
        return '#4CAF50';
      case 'andamento':
      case 'em andamento':
        return '#FF9800';
      case 'pendente':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'finalizado':
        return 'Finalizado';
      case 'andamento':
      case 'em andamento':
        return 'Em Andamento';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };

  const handleTarefaPress = (tarefa: Tarefa) => {
    onNavigate('TarefaDetalhesScreen', { 
      tarefaId: tarefa.taskId, 
      userId,
      tarefa 
    });
  };

  const sortedAndFilteredTarefas = useMemo(() => {
    let filteredList = tarefas;

    if (filter === 'pendente') {
      filteredList = filteredList.filter(t => t.status.toLowerCase() === 'pendente' || t.status.toLowerCase() === 'andamento');
    } else if (filter === 'finalizado') {
      filteredList = filteredList.filter(t => t.status.toLowerCase() === 'finalizado');
    }

    const statusOrder = ['pendente', 'andamento', 'finalizado'];

    return filteredList.sort((a, b) => {
      const statusA = a.status.toLowerCase();
      const statusB = b.status.toLowerCase();

      const indexA = statusOrder.indexOf(statusA) !== -1 ? statusOrder.indexOf(statusA) : 99;
      const indexB = statusOrder.indexOf(statusB) !== -1 ? statusOrder.indexOf(statusB) : 99;

      return indexA - indexB;
    });

  }, [tarefas, filter]);


  const renderTarefaItem = ({ item }: { item: Tarefa }) => (
    <TouchableOpacity
      style={styles.tarefaCard}
      onPress={() => handleTarefaPress(item)}
      disabled={deleting === item.taskId} 
    >
      <View style={styles.tarefaHeader}>
        <Text style={styles.tarefaTitulo}>{item.titulo}</Text>
        
        <View style={styles.actionStatusContainer}>
            <TouchableOpacity 
                style={styles.deleteButton}
                onPress={(e) => {
                    e.stopPropagation();
                    handleDelete(item.taskId);
                }}
                disabled={loading || deleting !== null}
            >
                {deleting === item.taskId ? (
                    <ActivityIndicator size="small" color="#dc3545" />
                ) : (
                    <Text style={styles.deleteIcon}>🗑️</Text>
                )}
            </TouchableOpacity>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(item.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusText(item.status)}
              </Text>
            </View>
        </View>
      </View>
      <Text style={styles.tarefaAutor}>
        Autor: {item.atribuido === 1 ? 'Amanda Andrade' : 'Franciele Santos'}
      </Text>
    </TouchableOpacity>
  );
  
  const FilterButtons = () => (
      <View style={styles.filterContainer}>
          <TouchableOpacity 
              style={[styles.filterButton, filter === 'all' && styles.filterActive]}
              onPress={() => setFilter('all')}
          >
              <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>Todas</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              style={[styles.filterButton, filter === 'pendente' && styles.filterActive]}
              onPress={() => setFilter('pendente')}
          >
              <Text style={[styles.filterText, filter === 'pendente' && styles.filterTextActive]}>Pendentes</Text>
          </TouchableOpacity>
          <TouchableOpacity 
              style={[styles.filterButton, filter === 'finalizado' && styles.filterActive]}
              onPress={() => setFilter('finalizado')}
          >
              <Text style={[styles.filterText, filter === 'finalizado' && styles.filterTextActive]}>Concluídas</Text>
          </TouchableOpacity>
      </View>
  );

  if (loading && tarefas.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando tarefas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lista de Tarefas</Text>
        <Text style={styles.subtitle}>
          Usuário: {userId === 1 ? 'Amanda Andrade' : 'Franciele Santos'}
        </Text>
        
        <TouchableOpacity onPress={fetchTarefas} style={styles.refreshButton}>
            <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>
      
      <FilterButtons /> 

      <FlatList
        data={sortedAndFilteredTarefas}
        renderItem={renderTarefaItem}
        keyExtractor={(item) => item.taskId.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={fetchTarefas}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhuma tarefa encontrada</Text>
            {filter !== 'all' && (
                <Text style={styles.emptyText}>com o filtro "{getStatusText(filter)}"</Text>
            )}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  refreshButton: {
      padding: 8,
      position: 'absolute',
      right: 10,
      top: 10,
  },
  refreshIcon: {
      fontSize: 24,
      color: '#007AFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  filterContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#e0e0e0',
  },
  filterButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      backgroundColor: '#f0f0f0',
  },
  filterActive: {
      backgroundColor: '#007AFF',
  },
  filterText: {
      color: '#333',
      fontWeight: '500',
  },
  filterTextActive: {
      color: '#fff',
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  tarefaCard: {
    backgroundColor: '#fff',
    padding: 16,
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
  tarefaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tarefaTitulo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  actionStatusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10, 
  },
  deleteButton: {
      padding: 4, 
      height: 28, 
      justifyContent: 'center',
  },
  deleteIcon: {
      fontSize: 18,
      color: '#dc3545', 
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 80,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  tarefaAutor: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default OcorrenciasScreen;