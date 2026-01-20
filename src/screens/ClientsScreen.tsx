import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  useWindowDimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ClientCard } from '../components/ClientCard';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../navigationTypes';
import { deleteClient, subscribeToClients } from '../services/clientService';
import { ClientRecord } from '../types';
import { matchesNameQuery } from '../utils/name';

type Props = NativeStackScreenProps<RootStackParamList, 'Clients'>;

export const ClientsScreen = ({ navigation }: Props) => {
  const { signOutApp } = useAuth();
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const { width } = useWindowDimensions();
  const horizontal = width < 400 ? 14 : 24;
  const topPad = width < 400 ? 14 : 24;

  useEffect(() => {
    const unsubscribe = subscribeToClients(
      (data) => {
        setClients(data);
        setLoading(false);
        setError('');
      },
      (message) => {
        setError(message);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  const filteredClients = useMemo(() => {
    return clients
      .map((client) => ({
        ...client,
        servicos: client.servicos.map((svc, idx) => ({
          ...svc,
          id: svc.id || `${client.id}-${idx}`,
        })),
      }))
      .filter((client) => matchesNameQuery(client.nomeCompleto, search));
  }, [clients, search]);

  const confirmDelete = (clientId: string, clientName: string) => {
    const performDelete = async () => {
      try {
        await deleteClient(clientId);
      } catch (err) {
        Alert.alert('Erro', 'Falha ao excluir. Tente novamente.');
      }
    };

    if (Platform.OS === 'web') {
      // Alert em RN Web não suporta múltiplos botões; usar confirm.
      // eslint-disable-next-line no-alert
      const ok = window.confirm(`Remover ${clientName}? Essa ação não pode ser desfeita.`);
      if (ok) performDelete();
      return;
    }

    Alert.alert(
      'Excluir cliente',
      `Remover ${clientName}? Essa ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: performDelete,
        },
      ],
    );
  };

  const handleSignOut = async () => {
    try {
      await signOutApp();
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível sair. Tente novamente.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { paddingHorizontal: horizontal, paddingTop: topPad }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>Painel</Text>
          <Text style={styles.title}>Clientes</Text>
          <Text style={styles.subtitle}>Busque pelo nome completo e gerencie serviços.</Text>
        </View>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBlock}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nome completo"
            placeholderTextColor="#8ea0b8"
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('ClientForm')}
          >
            <Text style={styles.addButtonText}>+ Novo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.catalogButton}
            onPress={() => navigation.navigate('Services')}
          >
            <Text style={styles.catalogText}>Catálogo</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.helper}>A chave de busca é o nome completo do cliente.</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#22c55e" />
          <Text style={{ marginTop: 8, color: '#cbd5e1' }}>Carregando clientes...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            filteredClients.length === 0 && styles.emptyList,
            { paddingBottom: 24 },
          ]}
          renderItem={({ item }) => (
            <ClientCard
              client={item}
              onEdit={() => navigation.navigate('ClientForm', { client: item })}
              onDelete={() => confirmDelete(item.id, item.nomeCompleto)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Nenhum cliente encontrado</Text>
              <Text style={styles.emptySubtitle}>Crie o primeiro cadastro.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#080f1f',
    paddingTop: 10,
    marginRight: 10,
    marginLeft: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  kicker: {
    color: '#a5b4fc',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#f8fafc',
    marginTop: 4,
  },
  subtitle: {
    color: '#cbd5e1',
    marginTop: 4,
  },
  signOutButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  signOutText: {
    color: '#fecdd3',
    fontWeight: '800',
  },
  searchBlock: {
    gap: 8,
    paddingBottom: 12,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    fontSize: 16,
    color: '#e2e8f0',
  },
  addButton: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    minWidth: 90,
    shadowColor: '#22c55e',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
  },
  addButtonText: {
    color: '#0f172a',
    fontWeight: '900',
    fontSize: 15,
  },
  catalogButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    minWidth: 90,
    shadowColor: '#6366f1',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
  },
  catalogText: {
    color: '#e2e8f0',
    fontWeight: '900',
    fontSize: 15,
  },
  helper: {
    color: '#94a3b8',
    fontSize: 12,
  },
  error: {
    color: '#fda4af',
    marginBottom: 8,
    fontWeight: '700',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyTitle: {
    fontWeight: '800',
    fontSize: 18,
    color: '#e2e8f0',
  },
  emptySubtitle: {
    color: '#94a3b8',
    marginTop: 4,
  },
});
