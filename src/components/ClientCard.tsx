import { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ClientRecord } from '../types';
import { formatCurrency, formatDateLabel } from '../utils/format';

type Props = {
  client: ClientRecord;
  onEdit: () => void;
  onDelete: () => void;
};

export const ClientCard = memo(({ client, onEdit, onDelete }: Props) => {
  const total = client.servicos.reduce((acc, svc) => acc + (svc.valor || 0), 0);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.name}>{client.nomeCompleto}</Text>
          <View style={styles.badgesRow}>
            {client.carro ? <Text style={styles.badge}>{client.carro}</Text> : null}
            {client.placa ? <Text style={styles.badge}>Placa {client.placa}</Text> : null}
            {client.telefone ? <Text style={styles.badge}>Tel {client.telefone}</Text> : null}
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionButton, styles.edit]} onPress={onEdit}>
            <Text style={styles.actionText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.delete]} onPress={onDelete}>
            <Text style={[styles.actionText, { color: '#fca5a5' }]}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.servicesBlock}>
        <Text style={styles.sectionTitle}>Serviços</Text>
        {client.servicos.length === 0 ? (
          <Text style={styles.subtle}>Nenhum serviço registrado.</Text>
        ) : (
          client.servicos.map((service) => (
            <View key={service.id} style={styles.serviceRow}>
              <Text style={styles.serviceText}>
                • {service.descricao}
                {service.data ? ` (${formatDateLabel(service.data)})` : ''}
              </Text>
              <Text style={styles.serviceValue}>{formatCurrency(service.valor || 0)}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0b1224',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#0f172a',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
    marginBottom: 18,
  },
  header: {
    flexDirection: 'row',
  },
  name: {
    fontSize: 20,
    fontWeight: '900',
    color: '#f8fafc',
  },
  subtle: {
    color: '#9ca3af',
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(99,102,241,0.15)',
    color: '#e0e7ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    fontWeight: '700',
    fontSize: 12,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.4)',
  },
  actions: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    gap: 8,
    marginLeft: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  edit: {
    borderColor: 'rgba(74,222,128,0.35)',
    backgroundColor: 'rgba(74,222,128,0.08)',
  },
  delete: {
    borderColor: 'rgba(239,68,68,0.35)',
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  actionText: {
    fontWeight: '800',
    color: '#4ade80',
  },
  servicesBlock: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 10,
  },
  sectionTitle: {
    fontWeight: '800',
    color: '#e2e8f0',
    marginBottom: 6,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  serviceText: {
    color: '#e5e7eb',
    flex: 1,
  },
  serviceValue: {
    fontWeight: '800',
    color: '#c7d2fe',
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#e5e7eb',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#a5b4fc',
  },
});
