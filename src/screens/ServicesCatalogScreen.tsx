import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  addCatalogService,
  CatalogService,
  deleteCatalogService,
  subscribeToCatalog,
} from '../services/serviceCatalogService';

export const ServicesCatalogScreen = () => {
  const [services, setServices] = useState<CatalogService[]>([]);
  const [newService, setNewService] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { width } = useWindowDimensions();
  const horizontal = width < 400 ? 14 : 20;

  useEffect(() => {
    const unsubscribe = subscribeToCatalog(
      (data) => {
        setServices(data);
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

  const handleAdd = async () => {
    const value = newService.trim();
    if (!value) {
      setError('Informe o nome do serviço.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addCatalogService(value);
      setNewService('');
    } catch (err: any) {
      setError(err?.message ?? 'Falha ao adicionar serviço.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (item: CatalogService) => {
    const perform = async () => {
      try {
        await deleteCatalogService(item.id);
      } catch (err) {
        Alert.alert('Erro', 'Não foi possível excluir. Tente novamente.');
      }
    };

    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (window.confirm(`Excluir "${item.nome}" do catálogo?`)) perform();
      return;
    }

    Alert.alert('Excluir serviço', `Excluir "${item.nome}" do catálogo?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: perform },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.container, { paddingHorizontal: horizontal, paddingBottom: 24 }]}>
          <View style={styles.header}>
            <Text style={styles.kicker}>Catálogo</Text>
            <Text style={styles.title}>Serviços disponíveis</Text>
            <Text style={styles.subtitle}>
              Gerencie a lista de serviços para sugerir no cadastro de clientes.
            </Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Ex: Lavagem detalhada"
              placeholderTextColor="#8ea0b8"
              value={newService}
              onChangeText={setNewService}
              autoCapitalize="sentences"
            />
            <TouchableOpacity
              style={[styles.addButton, saving ? styles.disabled : null]}
              onPress={handleAdd}
              disabled={saving}
            >
              <Text style={styles.addText}>{saving ? 'Adicionando...' : 'Adicionar'}</Text>
            </TouchableOpacity>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <View style={styles.loader}>
              <Text style={styles.loaderText}>Carregando serviços...</Text>
            </View>
          ) : (
            <FlatList
              data={services}
              keyExtractor={(item) => item.id}
              contentContainerStyle={services.length === 0 && styles.emptyList}
              renderItem={({ item }) => (
                <View style={styles.item}>
                  <Text style={styles.itemText}>{item.nome}</Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => confirmDelete(item)}
                  >
                    <Text style={styles.deleteText}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>Nenhum serviço cadastrado</Text>
                  <Text style={styles.emptySubtitle}>Adicione serviços para sugerir no cadastro.</Text>
                </View>
              }
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#080f1f',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
    minHeight: '100%',
  },
  header: {
    marginTop: 12,
    gap: 4,
  },
  kicker: {
    color: '#a5b4fc',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#f8fafc',
  },
  subtitle: {
    color: '#cbd5e1',
    marginTop: 2,
  },
  form: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  input: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#e2e8f0',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  addButton: {
    backgroundColor: '#22c55e',
    borderRadius: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: '#0f172a',
    fontWeight: '900',
  },
  disabled: { opacity: 0.7 },
  error: {
    color: '#fda4af',
    fontWeight: '700',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    color: '#cbd5e1',
  },
  emptyList: {
    flexGrow: 1,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  itemText: {
    color: '#e2e8f0',
    fontWeight: '700',
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  deleteText: {
    color: '#fecdd3',
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
    gap: 4,
  },
  emptyTitle: {
    color: '#e2e8f0',
    fontWeight: '800',
  },
  emptySubtitle: {
    color: '#94a3b8',
  },
});
