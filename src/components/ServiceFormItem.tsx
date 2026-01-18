import { memo, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ServiceEntry } from '../types';
import { LabeledInput } from './LabeledInput';

type Props = {
  index: number;
  service: ServiceEntry;
  onChange: (next: ServiceEntry) => void;
  onRemove: () => void;
  suggestions?: string[];
};

export const ServiceFormItem = memo(
  ({ index, service, onChange, onRemove, suggestions = [] }: Props) => {
    const [valorText, setValorText] = useState(
      service.valor && !Number.isNaN(service.valor) ? String(service.valor) : '',
    );

    useEffect(() => {
      setValorText(service.valor && !Number.isNaN(service.valor) ? String(service.valor) : '');
    }, [service.valor]);

    return (
      <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Serviço #{index + 1}</Text>
          <Text style={styles.subtitle}>Selecione no catálogo ou ajuste o valor/data</Text>
        </View>
        <TouchableOpacity onPress={onRemove} style={styles.deleteButton}>
          <Text style={styles.deleteText}>Remover</Text>
        </TouchableOpacity>
      </View>

      <LabeledInput
        label="Selecione o serviço"
        value={service.descricao}
        onChangeText={(text) => onChange({ ...service, descricao: text })}
        placeholder="Escolha abaixo ou digite"
        autoCapitalize="sentences"
      />

      {suggestions.length ? (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionLabel}>Catálogo</Text>
          <View style={styles.suggestionRow}>
            {suggestions.slice(0, 6).map((name) => (
              <TouchableOpacity
                key={name}
                style={[
                  styles.suggestionChip,
                  service.descricao === name ? styles.suggestionChipActive : null,
                ]}
                onPress={() => onChange({ ...service, descricao: name })}
              >
                <Text
                  style={[
                    styles.suggestionText,
                    service.descricao === name ? styles.suggestionTextActive : null,
                  ]}
                >
                  {name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.row}>
        <View style={styles.col}>
          <LabeledInput
            label="Valor"
            value={valorText}
            onChangeText={(text) => {
              setValorText(text);
              const normalized = text.replace(',', '.');
              const parsed = parseFloat(normalized);
              onChange({
                ...service,
                valor: Number.isNaN(parsed) ? 0 : parsed,
              });
            }}
            placeholder="Valor do serviço"
            keyboardType="numbers-and-punctuation"
            inputMode="decimal"
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.col}>
          <LabeledInput
            label="Data"
            value={service.data ?? ''}
            onChangeText={(text) => onChange({ ...service, data: text })}
            placeholder="DD/MM/AAAA"
            autoCapitalize="none"
          />
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 16,
    shadowColor: '#0f172a',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontWeight: '800',
    fontSize: 16,
    color: '#f8fafc',
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 2,
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  deleteText: {
    color: '#fecdd3',
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
  col: {
    flex: 1,
  },
  spacer: {
    width: 12,
  },
  suggestions: {
    marginTop: 8,
    gap: 4,
  },
  suggestionLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: 'rgba(99,102,241,0.16)',
    borderColor: 'rgba(99,102,241,0.4)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  suggestionChipActive: {
    backgroundColor: 'rgba(34,197,94,0.18)',
    borderColor: 'rgba(34,197,94,0.5)',
  },
  suggestionText: {
    color: '#e0e7ff',
    fontWeight: '700',
  },
  suggestionTextActive: {
    color: '#dcfce7',
  },
});
