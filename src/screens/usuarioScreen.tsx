import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';

interface User {
  id: number; 
  nome: string;
  email: string;
  cargo: string; 
}

interface UserScreenProps {
  userId: number;
  onNavigate: (screen: string, params?: any) => void;
}

const mockUsers: User[] = [
  { id: 42, nome: 'Usuário Logado Mock', email: 'logado@sistema.com', cargo: 'admin' },
  { id: 101, nome: 'Agente Silva Mock', email: 'silva@sistema.com', cargo: 'agente' },
  { id: 202, nome: 'Supervisor Carla Mock', email: 'carla@sistema.com', cargo: 'supervisor' },
];

const UserScreen: React.FC<UserScreenProps> = ({ userId, onNavigate }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:3000/users');

      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      const data: User[] = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de usuários. Carregando dados de simulação.');
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };
  const getRoleColor = (cargo: string | undefined | null): string => {
    const safeCargo = (cargo || '').toLowerCase().trim();
    
    switch (safeCargo) {
      case 'admin':
      case 'síndico':
        return '#EF5350';
      case 'supervisor':
        return '#FFA726';
      case 'porteiro':
      case 'agente':
      default:
        return '#66BB6A';
    }
  };

  const renderUserItem = ({ item }: { item: User }) => {
    const isCurrentUser = item.id === userId;
    
    const userTitle = item.cargo;

    return (
      <View style={[
        styles.userCard,
        isCurrentUser && styles.currentUserCard
      ]}>
        <View style={styles.cardHeader}>
          <Text style={styles.userName}>
            {item.nome}
            {isCurrentUser && <Text style={styles.youBadge}> (Você)</Text>}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: getRoleColor(userTitle) }]}>
            <Text style={styles.roleText}>
              {userTitle?.toUpperCase() ?? 'NÃO DEFINIDO'}
            </Text>
          </View>
        </View>
        <Text style={styles.userEmail}>{item.email}</Text>

        {isCurrentUser && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailText}>ID de Acesso: {item.id}</Text>
            <Text style={styles.detailText}>Status: Ativo</Text>
          </View>
        )}

      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando usuários...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gerenciamento de Usuários</Text>
      </View>

      <FlatList
        data={users.length > 0 ? users : mockUsers}
        renderItem={renderUserItem}
        keyExtractor={(item, index) => item?.id ? item.id.toString() : index.toString()} 
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum usuário encontrado na API.</Text>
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
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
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
  listContainer: {
    padding: 16,
    gap: 12,
  },
  userCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ccc',
    
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,

    ...(Platform.OS === 'web' && {
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
    }),
  },
  currentUserCard: {
    borderLeftColor: '#007AFF',
    backgroundColor: '#E3F2FD',
    shadowOpacity: 0.2,
    elevation: 5,
    ...(Platform.OS === 'web' && {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  youBadge: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  detailsContainer: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#d0d0d0',
  },
  detailText: {
    fontSize: 13,
    color: '#444',
    lineHeight: 20,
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

export default UserScreen;