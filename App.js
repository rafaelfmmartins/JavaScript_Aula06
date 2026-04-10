import { useState, useEffect } from 'react';
import { View, TextInput, Button, FlatList, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TarefaItem from './components/TarefaItem';

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [texto, setTexto] = useState('');

  // Carregar ao abrir o app
  useEffect(() => {
    carregarTarefas();
  }, []);

  const carregarTarefas = async () => {
    const dados = await AsyncStorage.getItem('tarefas');
    if (dados) setTarefas(JSON.parse(dados));
  };

  const salvarTarefas = async (lista) => {
    await AsyncStorage.setItem('tarefas', JSON.stringify(lista));
  };

  const adicionarTarefa = () => {
    if (!texto.trim()) return;
    // Adicionado o estado 'concluida' inicial como falso
    const nova = { id: Date.now().toString(), texto, concluida: false };
    const novaLista = [...tarefas, nova];
    setTarefas(novaLista);
    salvarTarefas(novaLista);
    setTexto('');
  };

  const removerTarefa = (id) => {
    const novaLista = tarefas.filter((t) => t.id !== id);
    setTarefas(novaLista);
    salvarTarefas(novaLista);
  };

  // Nível 1 e 2: Função para alternar o status da tarefa e salvar no storage
  const alternarConclusao = (id) => {
    const novaLista = tarefas.map((t) =>
      t.id === id ? { ...t, concluida: !t.concluida } : t
    );
    setTarefas(novaLista);
    salvarTarefas(novaLista);
  };

  // Nível 3: Função para limpar tudo (tela e storage)
  const limparTudo = async () => {
    setTarefas([]); // Limpa da tela
    await AsyncStorage.removeItem('tarefas'); // Remove do storage
  };

  // Extra: Contador de tarefas pendentes
  const tarefasPendentes = tarefas.filter((t) => !t.concluida).length;

  return (
    <View style={styles.container}>
      {/* Missão Extra: Exibição do contador no topo */}
      <Text style={styles.contador}>
        Tarefas Pendentes: {tarefasPendentes}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Digite uma nova tarefa..."
        value={texto}
        onChangeText={setTexto}
      />
      <Button title="Adicionar Tarefa" onPress={adicionarTarefa} />
      
      {/* Missão Nível 3: Botão Limpar Tudo */}
      <View style={styles.espacamento}>
        <Button title="Limpar Tudo" color="#ff5c5c" onPress={limparTudo} />
      </View>

      <FlatList
        data={tarefas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TarefaItem 
            tarefa={item} 
            onRemover={removerTarefa} 
            onAlternar={alternarConclusao} // Passando a nova função como prop
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 40, 
    paddingTop: 60 
  },
  contador: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333'
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 8,
    padding: 10, 
    marginBottom: 10, 
    fontSize: 16 
  },
  espacamento: {
    marginVertical: 10
  }
});