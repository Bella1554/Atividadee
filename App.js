import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';

const App = () => {
  // Define a URL da API para os recados.
  const apiUrl = 'https://api-mural.onrender.com/recados';

  // Estados para os campos do formulário.
  const [autor, setAutor] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregandoEnvio, setCarregandoEnvio] = useState(false);
  
  // Estados para a lista de recados e o status de carregamento.
  const [recados, setRecados] = useState([]);
  const [carregandoRecados, setCarregandoRecados] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(null);

  // Função assíncrona para buscar os recados da API.
  const fetchRecados = async () => {
    setCarregandoRecados(true);
    setErroCarregamento(null);
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error('Falha ao buscar recados.');
      }
      const data = await response.json();
      setRecados(data.reverse()); // Inverte a ordem para exibir os mais recentes no topo.
    } catch (error) {
      console.error('Erro ao buscar recados:', error);
      setErroCarregamento('Não foi possível carregar os recados. Tente novamente.');
    } finally {
      setCarregandoRecados(false);
    }
  };

  // useEffect para buscar os recados quando o componente é montado.
  useEffect(() => {
    fetchRecados();
  }, []);

  // Função assíncrona para lidar com o envio de um novo recado.
  const handleEnviarRecado = async () => {
    // Validação de entrada.
    if (autor.trim() === '' || mensagem.trim() === '') {
      Alert.alert('Atenção', 'Por favor, preencha seu nome e a mensagem.');
      return;
    }

    setCarregandoEnvio(true);

    try {
      // Cria o objeto de recado a ser enviado.
      const novoRecado = {
        autor: autor,
        mensagem: mensagem,
      };

      // Realiza a requisição POST para a API.
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(novoRecado),
      });

      if (!response.ok) {
        throw new Error('Falha ao enviar o recado para a API.');
      }

      // Mostra alerta de sucesso e limpa o formulário.
      Alert.alert('Sucesso!', 'Seu recado foi publicado no mural.');
      setAutor('');
      setMensagem('');
      
      // Busca os recados novamente para atualizar a lista.
      fetchRecados();

    } catch (error) {
      console.error('Erro ao enviar recado:', error);
      Alert.alert('Erro', 'Não foi possível enviar seu recado. Tente novamente.');
    } finally {
      setCarregandoEnvio(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Mural de Recados</Text>

      {/* Seção de envio de mensagens */}
      <View style={styles.formContainer}>
        <Text style={styles.label}>Seu Nome:</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu nome"
          placeholderTextColor="#999"
          value={autor}
          onChangeText={setAutor}
        />

        <Text style={styles.label}>Sua Mensagem:</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Escreva seu recado aqui..."
          placeholderTextColor="#999"
          value={mensagem}
          onChangeText={setMensagem}
          multiline
        />
        
        <Button
          title={carregandoEnvio ? "Enviando..." : "Publicar Recado"}
          onPress={handleEnviarRecado}
          disabled={carregandoEnvio}
          color="#3498db" // Azul vibrante para o botão
        />
      </View>

      {/* Seção de exibição de mensagens */}
      <View style={styles.listContainer}>
        <Text style={styles.subHeader}>Recados Publicados</Text>
        {carregandoRecados ? (
          <ActivityIndicator size="large" color="#3498db" />
        ) : erroCarregamento ? (
          <Text style={styles.errorText}>{erroCarregamento}</Text>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {recados.map((recado, index) => (
              <View key={index} style={styles.recadoCard}>
                <Text style={styles.recadoAutor}>{recado.autor}</Text>
                <Text style={styles.recadoMensagem}>{recado.mensagem}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

// Estilização com um visual mais moderno
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f4f7', // Cor de fundo mais suave
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#2c3e50', // Cor de texto escura e elegante
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12, // Bordas mais arredondadas
    marginBottom: 20,
    elevation: 5, // Sombra para Android
    shadowColor: '#000', // Sombra para iOS
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: '#34495e', // Cor de texto sutil
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#bdc3c7', // Borda mais suave
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: '#ecf0f1',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  listContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  subHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#2c3e50',
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  recadoCard: {
    backgroundColor: '#eaf4ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#3498db',
  },
  recadoAutor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2980b9',
    marginBottom: 5,
  },
  recadoMensagem: {
    fontSize: 14,
    color: '#34495e',
    lineHeight: 20,
  },
  errorText: {
    color: '#e74c3c',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  }
});

export default App;