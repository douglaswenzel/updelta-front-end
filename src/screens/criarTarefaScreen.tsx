import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { CreateTaskData, User } from '../services/api';
import { authService } from '../services/api';

interface CriarTarefasScreenProps {
  userId: number;
  onGoBack: () => void;
  onTarefaCriada?: (novaTarefa: any) => void;
}

const CriarTarefasScreen: React.FC<CriarTarefasScreenProps> = ({
  userId,
  onGoBack,
  onTarefaCriada,
}) => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false); 
  
  const [errorTitle, setErrorTitle] = useState(false);
  const [errorDescription, setErrorDescription] = useState(false);
  const [errorAssigned, setErrorAssigned] = useState(false);
  
  const [formData, setFormData] = useState<CreateTaskData>({
    titulo: '',
    descricao: '',
    atribuido: userId,
    status: 'pendente',
  });

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const carregarUsuarios = async () => {
    try {
      const usuarios = await authService.getUsers();
      setUsers(usuarios);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de usuários');
    }
  };

  const handleInputChange = (field: keyof CreateTaskData, value: string | number) => {
    if (field === 'titulo') setErrorTitle(false);
    if (field === 'descricao') setErrorDescription(false);
    if (field === 'atribuido') setErrorAssigned(false);
    
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = (): boolean => {
    let isValid = true;
    const errors: string[] = [];

    if (!formData.titulo.trim()) {
      errors.push('O campo Título é obrigatório.');
      setErrorTitle(true);
      isValid = false;
    } else {
      setErrorTitle(false);
    }

    if (!formData.descricao.trim()) {
      errors.push('O campo Descrição é obrigatório.');
      setErrorDescription(true);
      isValid = false;
    } else {
      setErrorDescription(false);
    }

    if (!formData.atribuido || formData.atribuido <= 0) {
      errors.push('Você deve atribuir a tarefa a um usuário válido.');
      setErrorAssigned(true);
      isValid = false;
    } else {
      setErrorAssigned(false);
    }
    
    if (!isValid) {
      Alert.alert('Campos Obrigatórios', errors.join('\n'));
    }

    return isValid;
  };

  const handleCriarTarefa = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const novaTarefa = await authService.createTask(formData);
      
      if (novaTarefa) {
        if (onTarefaCriada) {
          onTarefaCriada(novaTarefa);
        }
        setShowSuccessModal(true); 

      } else {
        Alert.alert('Erro', 'Não foi possível criar a tarefa (Resposta da API inválida).');
      }
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
      Alert.alert('Erro', 'Erro ao criar tarefa. Verifique a conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoHome = () => {
    setShowSuccessModal(false);
    onGoBack(); 
  };

  const getUserName = (userId: number) => {
    const user = users.find(u => u.userId === userId);
    return user ? `${user.nome} (${user.cargo})` : 'Selecionar usuário';
  };

  const filteredUsers = users.filter(user =>
    user.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.cargo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        formData.atribuido === item.userId && styles.userItemSelected
      ]}
      onPress={() => {
        handleInputChange('atribuido', item.userId);
        setShowUserDropdown(false);
        setSearchQuery('');
      }}
    >
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.nome}</Text>
        <Text style={styles.userDetails}>
          {item.cargo} • @{item.username}
        </Text>
      </View>
      {formData.atribuido === item.userId && (
        <Text style={styles.selectedIndicator}>✓</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Criar Nova Tarefa</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Informações da Tarefa</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={[styles.textInput, errorTitle && styles.inputError]}
              placeholder="Digite o título da tarefa"
              placeholderTextColor={errorTitle ? '#dc3545' : '#999'}
              value={formData.titulo}
              onChangeText={(text) => handleInputChange('titulo', text)}
              maxLength={100}
            />
            {errorTitle && <Text style={styles.errorText}>O título é obrigatório.</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea, errorDescription && styles.inputError]}
              placeholder="Descreva a tarefa em detalhes"
              placeholderTextColor={errorDescription ? '#dc3545' : '#999'}
              value={formData.descricao}
              onChangeText={(text) => handleInputChange('descricao', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
            {errorDescription && <Text style={styles.errorText}>A descrição é obrigatória.</Text>}
            <Text style={styles.charCount}>
              {formData.descricao.length}/500 caracteres
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Atribuir para *</Text>
            <TouchableOpacity
              style={[styles.dropdownButton, errorAssigned && styles.inputError]}
              onPress={() => setShowUserDropdown(true)}
            >
              <Text style={styles.dropdownButtonText}>
                {getUserName(formData.atribuido)}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
             {errorAssigned && <Text style={styles.errorText}>Selecione um usuário.</Text>}
          </View>
        
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleCriarTarefa}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Criar Tarefa</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showUserDropdown}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowUserDropdown(false);
          setSearchQuery('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Usuário</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowUserDropdown(false);
                  setSearchQuery('');
                }}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar usuário..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <FlatList
              data={filteredUsers}
              renderItem={renderUserItem}
              keyExtractor={(item) => item.userId.toString()}
              style={styles.usersList}
              ListEmptyComponent={
                <View style={styles.emptyUsers}>
                  <Text style={styles.emptyUsersText}>
                    {searchQuery ? 'Nenhum usuário encontrado' : 'Nenhum usuário disponível'}
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
      <Modal
        visible={showSuccessModal}
        animationType="fade"
        transparent={true}
        onRequestClose={handleGoHome}
      >
        <View style={styles.successModalOverlay}>
          <View style={styles.successModalContent}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.successTitle}>Tarefa Criada!</Text>
            <Text style={styles.successMessage}>A nova tarefa foi adicionada com sucesso e está pendente de execução.</Text>
            
            <TouchableOpacity
              style={[styles.button, styles.primaryButton, { marginTop: 20 }]}
              onPress={handleGoHome}
            >
              <Text style={styles.primaryButtonText}>Ir para Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
};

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
    padding: 16,
  },
  formCard: {
    backgroundColor: '#fff',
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
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  actionsContainer: {
    marginBottom: 20,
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
  inputError: {
    borderColor: '#dc3545',
    borderWidth: 2,
  },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: 18,
    color: '#666',
    fontWeight: 'bold',
  },
  searchContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  usersList: {
    maxHeight: 400,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userItemSelected: {
    backgroundColor: '#f0f8ff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  userDetails: {
    fontSize: 14,
    color: '#666',
  },
  selectedIndicator: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  emptyUsers: {
    padding: 32,
    alignItems: 'center',
  },
  emptyUsersText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  successModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  successIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
});

export default CriarTarefasScreen;