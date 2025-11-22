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
import { Tarefa, User, UpdateTaskData } from '../services/api'; 
import { authService } from '../services/api';

interface EditarTarefaScreenProps {
    tarefa: Tarefa; 
    onGoBack: () => void;
    onTarefaAtualizada: (tarefaAtualizada: Tarefa) => void;
}

const statusOptions = [
    { value: 'pendente', label: 'Pendente' },
    { value: 'andamento', label: 'Em Andamento' },
    { value: 'finalizado', label: 'Finalizado' },
];

const EditarTarefaScreen: React.FC<EditarTarefaScreenProps> = ({
    tarefa,
    onGoBack,
    onTarefaAtualizada,
}) => {
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [showUserDropdown, setShowUserDropdown] = useState(false);
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const [formData, setFormData] = useState<UpdateTaskData>({
        titulo: tarefa.titulo ?? '', 
        descricao: tarefa.descricao ?? '',
        atribuido: tarefa.atribuido ?? 0,
        status: tarefa.status ?? 'pendente',
    });
    
    const [errorTitle, setErrorTitle] = useState(false);
    const [errorDescription, setErrorDescription] = useState(false);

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

    const handleInputChange = (field: keyof UpdateTaskData, value: string | number) => {
        if (field === 'titulo') setErrorTitle(false);
        if (field === 'descricao') setErrorDescription(false);

        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const validateForm = (): boolean => {
        let isValid = true;
        const errors: string[] = [];

        if (!formData.titulo || (typeof formData.titulo === 'string' && !formData.titulo.trim())) {
            errors.push('O Título não pode estar vazio.');
            setErrorTitle(true);
            isValid = false;
        } else {
            setErrorTitle(false);
        }

        if (!formData.descricao || (typeof formData.descricao === 'string' && !formData.descricao.trim())) {
            errors.push('A Descrição não pode estar vazia.');
            setErrorDescription(true);
            isValid = false;
        } else {
            setErrorDescription(false);
        }
        
        if (!isValid) {
            Alert.alert('Validação', errors.join('\n'));
        }

        return isValid;
    };


    const handleSalvarTarefa = async () => {
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const tarefaAtualizada = await authService.updateTask(tarefa.taskId, formData);
            
            if (tarefaAtualizada) {
                Alert.alert('Sucesso', 'Tarefa atualizada com sucesso!');
                onTarefaAtualizada(tarefaAtualizada); 
                onGoBack();
            } else {
                Alert.alert('Erro', 'Não foi possível atualizar a tarefa (Resposta da API inválida).');
            }
        } catch (error) {
            console.error('Erro ao salvar tarefa:', error);
            Alert.alert('Erro', 'Falha ao comunicar com o servidor. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const getUserName = (userId: number | undefined) => {
        if (userId === undefined || userId <= 0) {
            return 'Nenhum usuário atribuído';
        }
        const user = users.find(u => u.userId === userId);
        return user ? `${user.nome} (${user.cargo})` : 'Usuário Desconhecido';
    };

    const getStatusLabel = (value: string | undefined) => {
        if (!value) return 'Status Desconhecido';
        const status = statusOptions.find(opt => opt.value === value.toLowerCase());
        return status ? status.label : value;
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
                    {item.cargo}
                </Text>
            </View>
            {formData.atribuido === item.userId && (
                <Text style={styles.selectedIndicator}>✓</Text>
            )}
        </TouchableOpacity>
    );

    const renderStatusItem = ({ item }: { item: { value: string, label: string } }) => (
        <TouchableOpacity
            style={[
                styles.userItem,
                (formData.status ?? '').toLowerCase() === item.value && styles.userItemSelected
            ]}
            onPress={() => {
                handleInputChange('status', item.value);
                setShowStatusDropdown(false);
            }}
        >
            <Text style={styles.userName}>{item.label}</Text>
            {(formData.status ?? '').toLowerCase() === item.value && (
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
                <Text style={styles.headerTitle}>Editar Tarefa #{tarefa.taskId!}</Text> 
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.formCard}>
                    <Text style={styles.sectionTitle}>Edição da Tarefa</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Título *</Text>
                        <TextInput
                            style={[styles.textInput, errorTitle && styles.inputError]}
                            placeholder="Digite o título da tarefa"
                            value={formData.titulo!} 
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
                            value={formData.descricao!} 
                            onChangeText={(text) => handleInputChange('descricao', text)}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            maxLength={500}
                        />
                         {errorDescription && <Text style={styles.errorText}>A descrição é obrigatória.</Text>}
                        <Text style={styles.charCount}>
                            {formData.descricao ? formData.descricao.length : 0}/500 caracteres
                        </Text>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Atribuir para</Text>
                        <TouchableOpacity
                            style={styles.dropdownButton}
                            onPress={() => setShowUserDropdown(true)}
                        >
                            <Text style={styles.dropdownButtonText}>
                                {getUserName(formData.atribuido)}
                            </Text>
                            <Text style={styles.dropdownArrow}>▼</Text>
                        </TouchableOpacity>
                    </View>
                    
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Status</Text>
                        <TouchableOpacity
                            style={styles.dropdownButton}
                            onPress={() => setShowStatusDropdown(true)}
                        >
                            <Text style={styles.dropdownButtonText}>
                                {getStatusLabel(formData.status)}
                            </Text>
                            <Text style={styles.dropdownArrow}>▼</Text>
                        </TouchableOpacity>
                    </View>
                
                </View>

                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={handleSalvarTarefa}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Salvar Alterações</Text>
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
                            <Text style={styles.modalTitle}>Atribuir a...</Text>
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
                        />
                    </View>
                </View>
            </Modal>

            <Modal
                visible={showStatusDropdown}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowStatusDropdown(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Alterar Status</Text>
                            <TouchableOpacity
                                onPress={() => setShowStatusDropdown(false)}
                                style={styles.modalCloseButton}
                            >
                                <Text style={styles.modalCloseText}>✕</Text>
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={statusOptions}
                            renderItem={renderStatusItem}
                            keyExtractor={(item) => item.value}
                            style={styles.usersList}
                        />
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
        flexShrink: 1,
        textAlign: 'center',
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
});

export default EditarTarefaScreen;