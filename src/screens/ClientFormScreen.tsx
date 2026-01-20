import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ClientFormValues, ServiceEntry } from '../types';
import { RootStackParamList } from '../navigationTypes';
import { createClient, updateClient } from '../services/clientService';
import { hasAtLeastTwoNames } from '../utils/name';
import { LabeledInput } from '../components/LabeledInput';
import { ServiceFormItem } from '../components/ServiceFormItem';
import { formatCurrency } from '../utils/format';
import { isValidPhone, isValidPlate } from '../utils/validation';
import { subscribeToCatalog } from '../services/serviceCatalogService';

type Props = NativeStackScreenProps<RootStackParamList, 'ClientForm'>;

const makeEmptyService = (): ServiceEntry => {
  const today = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const formatted = `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`;
  return {
    id: `service-${Date.now()}`,
    descricao: '',
    valor: 0,
    data: formatted,
  };
};

export const ClientFormScreen = ({ route, navigation }: Props) => {
  const existingClient = route.params?.client;
  const { width } = useWindowDimensions();
  const horizontal = width < 400 ? 14 : 20;

  const [form, setForm] = useState<ClientFormValues>({
    nomeCompleto: existingClient?.nomeCompleto ?? '',
    carro: existingClient?.carro ?? '',
    placa: existingClient?.placa ?? '',
    telefone: existingClient?.telefone ?? '',
    servicos:
      existingClient?.servicos?.length && existingClient.servicos.length > 0
        ? existingClient.servicos
        : [makeEmptyService()],
  });
  const [errors, setErrors] = useState<{
    nomeCompleto?: string;
    servicos?: string;
    placa?: string;
    telefone?: string;
    carro?: string;
  }>({});
  const [saving, setSaving] = useState(false);

  const total = useMemo(
    () => form.servicos.reduce((sum, svc) => sum + (svc.valor || 0), 0),
    [form.servicos],
  );
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToCatalog(
      (data) => setSuggestions(data.map((item) => item.nome)),
      () => undefined,
    );
    return unsubscribe;
  }, []);

  const validate = () => {
    const nextErrors: typeof errors = {};
    if (!hasAtLeastTwoNames(form.nomeCompleto)) {
      nextErrors.nomeCompleto = 'Informe nome e sobrenome (mínimo 2 palavras).';
    }
    if (!form.carro.trim()) {
      nextErrors.carro = 'Carro é obrigatório.';
    }
    if (!form.placa.trim()) {
      nextErrors.placa = 'Placa é obrigatória.';
    } else if (!isValidPlate(form.placa)) {
      nextErrors.placa = 'Placa inválida. Use 3 letras + 4 números ou 4 letras + 3 números.';
    }
    if (!form.telefone.trim()) {
      nextErrors.telefone = 'Telefone é obrigatório.';
    } else if (!isValidPhone(form.telefone)) {
      nextErrors.telefone = 'Telefone inválido. Informe DDD + número (10 ou 11 dígitos).';
    }
    const validServices = form.servicos.filter(
      (svc) => svc.descricao.trim() && Number(svc.valor) > 0 && svc.data?.trim(),
    );
    if (!validServices.length) {
      nextErrors.servicos = 'Adicione pelo menos um serviço com valor.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      if (existingClient) {
        await updateClient(existingClient.id, form);
      } else {
        await createClient(form);
      }
      navigation.goBack();
    } catch (err: any) {
      console.error(err);
      const message = err?.message ?? 'Não foi possível salvar. Tente novamente.';
      Alert.alert('Erro', message);
    } finally {
      setSaving(false);
    }
  };

  const updateService = (id: string, next: ServiceEntry) => {
    setForm((prev) => ({
      ...prev,
      servicos: prev.servicos.map((svc) => (svc.id === id ? next : svc)),
    }));
  };

  const removeService = (id: string) => {
    setForm((prev) => {
      const remaining = prev.servicos.filter((svc) => svc.id !== id);
      return { ...prev, servicos: remaining.length ? remaining : [makeEmptyService()] };
    });
  };

  const addService = () => {
    setForm((prev) => ({
      ...prev,
      servicos: [...prev.servicos, makeEmptyService()],
    }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={[styles.container, { paddingHorizontal: horizontal }]}>
          <View style={styles.header}>
            <Text style={styles.kicker}>Cadastro</Text>
            <Text style={styles.title}>{existingClient ? 'Editar cliente' : 'Novo cliente'}</Text>
            <Text style={styles.subtitle}>
              Nome completo é a chave principal. Serviços acumulam valores individuais.
            </Text>
          </View>

          <View style={styles.card}>
            <LabeledInput
              label="Nome completo"
              value={form.nomeCompleto}
              onChangeText={(text) => setForm((prev) => ({ ...prev, nomeCompleto: text }))}
              placeholder="Digite o nome completo"
              autoCapitalize="words"
              error={errors.nomeCompleto}
            />

            <LabeledInput
              label="Carro"
              value={form.carro}
              onChangeText={(text) => setForm((prev) => ({ ...prev, carro: text }))}
              placeholder="Digite o veículo"
              error={errors.carro}
            />

            <LabeledInput
              label="Placa"
              value={form.placa}
              onChangeText={(text) => setForm((prev) => ({ ...prev, placa: text.toUpperCase() }))}
              placeholder="Digite a placa"
              autoCapitalize="characters"
              error={errors.placa}
            />

            <LabeledInput
              label="Telefone"
              value={form.telefone}
              onChangeText={(text) => setForm((prev) => ({ ...prev, telefone: text }))}
              placeholder="Digite o telefone"
              keyboardType="phone-pad"
              error={errors.telefone}
            />
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Serviços</Text>
              <Text style={styles.sectionSubtitle}>Adicione cada serviço com valor e data.</Text>
            </View>
            <TouchableOpacity style={styles.secondaryButton} onPress={addService}>
              <Text style={styles.secondaryButtonText}>Adicionar serviço</Text>
            </TouchableOpacity>
          </View>
          {errors.servicos ? <Text style={styles.error}>{errors.servicos}</Text> : null}

          {form.servicos.map((service, index) => (
            <ServiceFormItem
              key={service.id}
              index={index}
              service={service}
              onChange={(next) => updateService(service.id, next)}
              onRemove={() => removeService(service.id)}
              suggestions={suggestions}
            />
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total previsto</Text>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, saving ? styles.disabledButton : null]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.primaryButtonText}>
              {saving ? 'Salvando...' : existingClient ? 'Salvar alterações' : 'Criar cliente'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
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
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 14,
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
    marginTop: 4,
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#0f172a',
    shadowOpacity: 0.15,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#f8fafc',
  },
  sectionSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.4)',
    backgroundColor: 'rgba(99,102,241,0.12)',
  },
  secondaryButtonText: {
    color: '#c7d2fe',
    fontWeight: '800',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  totalLabel: {
    fontWeight: '800',
    color: '#e5e7eb',
  },
  totalValue: {
    fontWeight: '900',
    color: '#a5b4fc',
    fontSize: 17,
  },
  error: {
    color: '#fda4af',
    fontWeight: '700',
    marginBottom: 4,
  },
  primaryButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#22c55e',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
  },
  primaryButtonText: {
    color: '#0f172a',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 0.2,
  },
  disabledButton: {
    opacity: 0.7,
  },
});
