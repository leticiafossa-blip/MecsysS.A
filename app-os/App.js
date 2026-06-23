import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://localhost:3000'; 

const Stack = createNativeStackNavigator();

// --- TELA DE LOGIN ---
function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/login`, { username, password });
      await AsyncStorage.setItem('userToken', response.data.token);
      navigation.replace('Home');
    } catch (error) {
      alert('Falha na Autenticação: Verifique suas credenciais ou a conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.containerCenter}>
      <Text style={styles.title}>MecSys Mobile</Text>
      <Text style={styles.subtitle}>Módulo de Manutenção</Text>
      
      <View style={styles.cardLogin}>
        <TextInput style={styles.input} placeholder="Matrícula ou Usuário" value={username} onChangeText={setUsername} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Senha de Acesso" secureTextEntry value={password} onChangeText={setPassword} />
        
        {loading ? (
          <ActivityIndicator size="large" color="#3498db" />
        ) : (
          <View>
            <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
              <Text style={styles.btnPrimaryText}>Autenticar Técnico</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.btnSecondary} onPress={() => navigation.navigate('Register')}>
              <Text style={styles.btnSecondaryText}>Cadastrar novo técnico</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// --- TELA DE CADASTRO ---
function RegisterScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!username || !password) {
      alert('Erro: Preencha um usuário e uma senha para cadastrar.');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/register`, { username, password });
      alert(`Sucesso: Técnico '${username}' cadastrado! Agora você pode fazer o login.`);
      navigation.goBack(); 
    } catch (error) {
      alert('Erro: Não foi possível cadastrar. O usuário pode já existir ou o servidor está offline.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.containerCenter}>
      <Text style={styles.title}>Novo Técnico</Text>
      <Text style={styles.subtitle}>Crie suas credenciais de acesso</Text>
      
      <View style={styles.cardLogin}>
        <TextInput style={styles.input} placeholder="Defina um Usuário" value={username} onChangeText={setUsername} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Defina uma Senha" secureTextEntry value={password} onChangeText={setPassword} />
        
        {loading ? (
          <ActivityIndicator size="large" color="#27ae60" />
        ) : (
          <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: '#27ae60' }]} onPress={handleRegister}>
            <Text style={styles.btnPrimaryText}>Salvar Cadastro</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// --- TELA PRINCIPAL (HOME) ---
function HomeScreen({ navigation }) {
  const [osList, setOsList] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [equipment, setEquipment] = useState('');
  const [priority, setPriority] = useState('MÉDIA');
  const [pendingSync, setPendingSync] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchOS();
    checkPending();
  }, []);

  const checkPending = async () => {
    try {
      const stored = await AsyncStorage.getItem('pendingOS');
      const pending = stored ? JSON.parse(stored) : [];
      if (pending.length > 0) setPendingSync(true);
    } catch (e) {
      console.log('Cache limpo');
    }
  };

  const fetchOS = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/os?timestamp=${new Date().getTime()}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setOsList(response.data);
      await AsyncStorage.setItem('osCache', JSON.stringify(response.data));
    } catch (error) {
      try {
        const cache = await AsyncStorage.getItem('osCache');
        if (cache) setOsList(JSON.parse(cache));
      } catch(e) {}
    }
  };

  const handleCreateOS = async () => {
    if (!title || !description || !equipment) {
      alert('Erro de Validação: Preencha os campos obrigatórios (Título, TAG e Diagnóstico).');
      return;
    }
    const newOS = { title, description, equipment, priority, status: 'PENDENTE' };
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(`${API_URL}/os`, newOS, { headers: { Authorization: `Bearer ${token}` } });
      clearForm();
      fetchOS(); 
      alert('Sucesso: Ordem de Serviço criada com sucesso e enviada ao servidor!');
    } catch (error) {
      try {
        const stored = await AsyncStorage.getItem('pendingOS');
        const pending = stored ? JSON.parse(stored) : [];
        pending.push(newOS);
        await AsyncStorage.setItem('pendingOS', JSON.stringify(pending));
        setPendingSync(true);
        alert('Modo Offline: Sem internet! A OS foi salva no dispositivo e entrará na fila de sincronização.');
        clearForm();
      } catch (cacheError) {
        await AsyncStorage.setItem('pendingOS', JSON.stringify([newOS]));
        setPendingSync(true);
        alert('Modo Offline: OS salva no cache local limpo.');
        clearForm();
      }
    }
  };

  const completeOS = async (id) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.put(`${API_URL}/os/${id}/status`, { status: 'CONCLUIDA', technician_notes: 'Resolvido em campo.' }, { headers: { Authorization: `Bearer ${token}` } });
      fetchOS();
      alert('Sucesso: Ordem de Serviço dada como Concluída!');
    } catch (error) {
      alert('Erro: Não foi possível concluir a OS no momento.');
    }
  };

  const handleDeleteOS = async (id) => {
    if (window.confirm("Tem certeza que deseja excluir esta Ordem de Serviço da tela?")) {
      try {
        const token = await AsyncStorage.getItem('userToken');
        await axios.delete(`${API_URL}/os/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        fetchOS();
        alert('Removida: Ordem de Serviço excluída com sucesso.');
      } catch (error) {
        alert('Erro: Não foi possível deletar a OS. Tente novamente.');
      }
    }
  };

  // NOVA FUNÇÃO: SAIR DO SISTEMA
  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('osCache'); // Limpa a tela para o próximo usuário
    navigation.replace('Login');
  };

  const clearForm = () => { setTitle(''); setDescription(''); setEquipment(''); setPriority('MÉDIA'); };

  const syncOfflineData = async () => {
    let pending = [];
    try {
      const stored = await AsyncStorage.getItem('pendingOS');
      pending = stored ? JSON.parse(stored) : [];
    } catch (e) {
      alert('Erro: Cache corrompido.');
      return;
    }

    if (pending.length === 0) {
      alert('Status do Sistema: Sua base de dados já está sincronizada com o servidor.');
      return;
    }

    setSyncing(true);
    const token = await AsyncStorage.getItem('userToken');
    let successCount = 0;
    let failedOS = []; 

    setTimeout(async () => {
      for (let os of pending) {
        try {
          await axios.post(`${API_URL}/os`, os, { headers: { Authorization: `Bearer ${token}` } });
          successCount++;
        } catch (err) { 
          failedOS.push(os); 
        }
      }
      
      await AsyncStorage.setItem('pendingOS', JSON.stringify(failedOS));
      if (failedOS.length === 0) setPendingSync(false);
      
      setSyncing(false);
      fetchOS();
      
      if (successCount > 0) {
        alert(`Sincronização Concluída: ${successCount} registros enviados ao servidor.`);
      } else {
        alert('Erro no Servidor: Nenhuma OS pôde ser sincronizada.');
      }
    }, 1000);
  };

  const getPriorityColor = (level) => {
    if (level === 'ALTA') return '#e74c3c';
    if (level === 'MÉDIA') return '#f1c40f';
    return '#3498db';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
      <View style={styles.formCard}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
          <Text style={styles.sectionTitle}>Abertura de Chamado Técnico</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={{color: '#e74c3c', fontWeight: 'bold', fontSize: 16}}>Sair 🚪</Text>
          </TouchableOpacity>
        </View>

        <TextInput style={styles.input} placeholder="Título do Chamado" value={title} onChangeText={setTitle} />
        <TextInput style={styles.input} placeholder="TAG do Equipamento (Ex: K-200)" value={equipment} onChangeText={setEquipment} />
        <TextInput style={styles.input} placeholder="Diagnóstico Preliminar" value={description} onChangeText={setDescription} multiline />
        
        <Text style={styles.label}>Nível de Prioridade:</Text>
        <View style={styles.priorityRow}>
          {['BAIXA', 'MÉDIA', 'ALTA'].map(level => (
            <TouchableOpacity key={level} style={[styles.priorityBtn, priority === level && { backgroundColor: getPriorityColor(level), borderColor: getPriorityColor(level) }]} onPress={() => setPriority(level)}>
              <Text style={[styles.priorityText, priority === level && { color: '#fff' }]}>{level}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.btnPrimary} onPress={handleCreateOS}>
          <Text style={styles.btnPrimaryText}>Registrar Nova OS</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.syncBtn, pendingSync ? styles.syncBtnWarning : null]} onPress={syncOfflineData} disabled={syncing}>
        {syncing ? <ActivityIndicator color="#fff" /> : <Text style={styles.syncText}>Processar Sincronização em Lote {pendingSync ? '⚠️ (Pendências)' : '✅'}</Text>}
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Fila de Execução</Text>
      
      {osList.map((item, index) => (
        <View key={item.id ? item.id.toString() : index.toString()} style={[styles.card, { borderLeftColor: getPriorityColor(item.priority), borderLeftWidth: 5 }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{item.title} <Text style={{fontSize: 12, color: '#7f8c8d'}}>#{item.id || 'N/A'}</Text></Text>
            <View style={[styles.badge, { backgroundColor: getPriorityColor(item.priority) }]}><Text style={styles.badgeText}>{item.priority}</Text></View>
          </View>
          <Text style={styles.cardText}><Text style={{fontWeight: 'bold'}}>Ativo:</Text> {item.equipment || 'N/A'}</Text>
          <Text style={styles.cardText}><Text style={{fontWeight: 'bold'}}>Detalhes:</Text> {item.description}</Text>
          
          <View style={styles.cardFooter}>
            <Text style={[styles.status, item.status === 'CONCLUIDA' ? {color: '#27ae60'} : {color: '#e67e22'}]}>
              Status: {item.status}
            </Text>
            
            {item.status !== 'CONCLUIDA' && item.id ? (
              <TouchableOpacity onPress={() => completeOS(item.id)}>
                <Text style={styles.actionText}>Dar Baixa ✔️</Text>
              </TouchableOpacity>
            ) : item.id ? (
              <TouchableOpacity onPress={() => handleDeleteOS(item.id)}>
                <Text style={[styles.actionText, {color: '#e74c3c'}]}>Deletar 🗑️</Text>
              </TouchableOpacity>
            ) : null}

          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// --- NAVEGAÇÃO ---
const StackNav = createNativeStackNavigator();
export default function App() {
  return (
    <NavigationContainer>
      <StackNav.Navigator screenOptions={{ headerStyle: { backgroundColor: '#2c3e50' }, headerTintColor: '#fff', headerTitleAlign: 'center' }}>
        <StackNav.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <StackNav.Screen name="Register" component={RegisterScreen} options={{ title: 'Cadastrar Técnico' }} />
        <StackNav.Screen name="Home" component={HomeScreen} options={{ title: 'Painel do Técnico - MecSys', headerBackVisible: false }} />
      </StackNav.Navigator>
    </NavigationContainer>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  containerCenter: { flex: 1, padding: 20, backgroundColor: '#ecf0f1', justifyContent: 'center' },
  container: { flex: 1, padding: 15, backgroundColor: '#ecf0f1' },
  title: { fontSize: 32, fontWeight: '900', color: '#2c3e50', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#7f8c8d', textAlign: 'center', marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#34495e', marginBottom: 10, marginTop: 5 },
  label: { fontSize: 14, color: '#7f8c8d', marginBottom: 5, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#bdc3c7', padding: 12, marginBottom: 12, borderRadius: 8, backgroundColor: '#fff', fontSize: 16 },
  cardLogin: { backgroundColor: '#fff', padding: 25, borderRadius: 12, elevation: 4 },
  formCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 3 },
  priorityRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  priorityBtn: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#bdc3c7', borderRadius: 6, marginHorizontal: 3, alignItems: 'center' },
  priorityText: { fontWeight: 'bold', color: '#7f8c8d' },
  btnPrimary: { backgroundColor: '#2c3e50', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnSecondary: { padding: 15, alignItems: 'center' },
  btnSecondaryText: { color: '#2980b9', fontWeight: 'bold', fontSize: 14 },
  syncBtn: { backgroundColor: '#27ae60', padding: 15, borderRadius: 8, marginBottom: 15, alignItems: 'center' },
  syncBtnWarning: { backgroundColor: '#e67e22' },
  syncText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  cardText: { fontSize: 14, color: '#34495e', marginBottom: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, borderTopWidth: 1, borderTopColor: '#ecf0f1', paddingTop: 10 },
  status: { fontWeight: 'bold' },
  actionText: { color: '#2980b9', fontWeight: 'bold' }
});