export interface User {
  userId: number;
  nome: string;
  cargo: string;
  username: string;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface Tarefa {
  taskId: number;
  titulo: string;
  descricao: string;
  atribuido: number;
  status: string;
}

export interface UpdateTaskData {
  status?: string;
  titulo?: string;
  descricao?: string;
  atribuido?: number;
}

export interface CreateTaskData {
  titulo: string;
  descricao: string;
  atribuido: number;
  status: string;
}

class AuthService {
  private readonly API_URL = 'http://localhost:3000';

  async login(credentials: AuthCredentials): Promise<User | null> {
    try {
      const response = await fetch(`${this.API_URL}/users`);
      
      if (!response.ok) {
        throw new Error('Erro ao buscar usuários');
      }

      const users: User[] = await response.json();

      const user = users.find(u => u.username === credentials.username);

      if (user && credentials.password === '1234') {
        return user;
      }
      

      return null;
    } catch (error) {
      console.error('Erro no login:', error);
      throw new Error('Erro de conexão com o servidor');
    }
  }
  
  async getUserById(userId: number): Promise<User | null> {
    try {
      const response = await fetch(`${this.API_URL}/users/${userId}`);
      
      if (!response.ok) {
        throw new Error('Erro ao buscar usuário');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      return null;
    }
  }

    async createTask(taskData: CreateTaskData): Promise<Tarefa | null> {
    try {
      const response = await fetch(`${this.API_URL}/tarefas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar tarefa');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao criar tarefa:', error);
      throw new Error('Erro de conexão ao criar tarefa');
    }
  }

  async updateTask(taskId: number, updates: UpdateTaskData): Promise<Tarefa | null> {
    try {
      const response = await fetch(`${this.API_URL}/tarefas/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Erro ao atualizar tarefa');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
      throw new Error('Erro de conexão ao atualizar tarefa');
    }
  }

  async getTarefas(): Promise<Tarefa[]> {
    try {
      const response = await fetch(`${this.API_URL}/tarefas`);
      
      if (!response.ok) {
        throw new Error('Erro ao buscar tarefas');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
      throw new Error('Erro de conexão ao buscar tarefas');
    }
  }


  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${this.API_URL}/users`);
      
      if (!response.ok) {
        throw new Error('Erro ao buscar usuários');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw new Error('Erro de conexão ao buscar usuários');
    }
  }

  async deleteTask(taskId: number): Promise<boolean> {
    const url = `${this.API_URL}/tarefas/${taskId}`;
    console.log(`[API SERVICE] Tentando DELETE em: ${url}`); 

    try {
      const response = await fetch(url, {
        method: 'DELETE',
      });
      
      console.log(`[API SERVICE] Status da Resposta: ${response.status}`);
      
      if (response.ok) {
        return true;
      }

      const errorText = await response.text();
      console.error(`[API SERVICE] Falha no DELETE: Status ${response.status}. Detalhes: ${errorText}`);
      
      return false; 

    } catch (error) {
      console.error(`[API SERVICE] Erro de rede ao deletar tarefa ${taskId}:`, error);
      return false; 
    }
  }

}


export const authService = new AuthService();