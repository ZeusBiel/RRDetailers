import {
  DataSnapshot,
  get,
  onValue,
  ref,
  remove,
  serverTimestamp,
  set,
  update,
} from 'firebase/database';

import { ClientFormValues, ClientRecord, ServiceEntry } from '../types';
import {
  cleanText,
  hasAtLeastTwoNames,
  nameToKey,
  normalizeFullName,
} from '../utils/name';
import { isValidPhone, isValidPlate } from '../utils/validation';
import { database } from './firebase';

const CLIENTS_PATH = 'clientes';

const parseServices = (raw: unknown): ServiceEntry[] => {
  if (!raw) return [];
  const source = Array.isArray(raw) ? raw : Object.values(raw as Record<string, unknown>);

  return source
    .filter(Boolean)
    .map((item, index) => {
      const data = item as Partial<ServiceEntry> & { data?: string };
      return {
        // id gerado localmente para UI (não persistido no RTDB)
        id: `srv-${index}`,
        descricao: cleanText(data.descricao ?? ''),
        valor:
          typeof data.valor === 'string'
            ? parseFloat((data.valor as string).replace(',', '.')) || 0
            : Number(data.valor ?? 0) || 0,
        data: data.data ? cleanText(data.data) : undefined,
      };
    })
    .filter((item) => item.descricao || item.valor);
};

const mapSnapshotToClients = (snapshot: DataSnapshot): ClientRecord[] => {
  const data = snapshot.val() as Record<string, any> | null;
  if (!data) return [];

  return Object.entries(data)
    .map(([id, value]) => {
      const client = value as Partial<ClientRecord> & { servicos?: unknown };
      return {
        id,
        nomeCompleto: client.nomeCompleto ?? '',
        nomeNormalizado:
          client.nomeNormalizado ??
          (client.nomeCompleto
            ? nameToKey(client.nomeCompleto)
            : normalizeFullName(client.nomeCompleto ?? '')),
        carro: client.carro ?? '',
        placa: client.placa ?? '',
        telefone: client.telefone ?? '',
        servicos: parseServices(client.servicos),
        criadoEm: client.criadoEm,
        atualizadoEm: client.atualizadoEm,
      };
    })
    .sort((a, b) =>
      a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt', {
        sensitivity: 'base',
      }),
    );
};

const sanitizeClientInput = (input: ClientFormValues) => {
  const trimmedName = cleanText(input.nomeCompleto);
  if (input.placa && !isValidPlate(input.placa)) {
    throw new Error('Placa inválida. Use 3 letras + 4 números ou 4 letras + 3 números.');
  }
  if (input.telefone && !isValidPhone(input.telefone)) {
    throw new Error('Telefone inválido. Informe DDD + número com 10 ou 11 dígitos.');
  }
  const safeServices = input.servicos
    .map((service, index) => {
      const rawValor =
        typeof service.valor === 'string'
          ? parseFloat((service.valor as string).replace(',', '.')) || 0
          : Number(service.valor) || 0;
      return {
        // id não é salvo no RTDB para evitar falha nas regras
        descricao: cleanText(service.descricao),
        valor: rawValor,
        data: service.data ? cleanText(service.data) : undefined,
      } as const;
    })
    .filter((service) => service.descricao && service.valor > 0);

  if (!safeServices.length) {
    throw new Error('Adicione pelo menos um serviço com valor maior que zero.');
  }

  return {
    nomeCompleto: trimmedName,
    nomeNormalizado: nameToKey(trimmedName),
    carro: cleanText(input.carro || ''),
    placa: cleanText(input.placa || '').toUpperCase(),
    telefone: cleanText(input.telefone || ''),
    servicos: safeServices,
  };
};

export const subscribeToClients = (
  onChange: (clients: ClientRecord[]) => void,
  onError?: (message: string) => void,
) => {
  const clientsRef = ref(database, CLIENTS_PATH);
  const unsubscribe = onValue(
    clientsRef,
    (snapshot) => {
      const clients = mapSnapshotToClients(snapshot);
      onChange(clients);
    },
    (error) => {
      onError?.(error.message);
    },
  );

  return unsubscribe;
};

export const createClient = async (input: ClientFormValues) => {
  const sanitized = sanitizeClientInput(input);
  if (!hasAtLeastTwoNames(sanitized.nomeCompleto)) {
    throw new Error('Informe nome e sobrenome.');
  }
  const clientId = nameToKey(sanitized.nomeCompleto);
  const targetRef = ref(database, `${CLIENTS_PATH}/${clientId}`);

  const existing = await get(targetRef);
  if (existing.exists()) {
    throw new Error('Já existe um cliente com esse nome completo.');
  }

  const now = Date.now();
  await set(targetRef, {
    ...sanitized,
    criadoEm: now,
    atualizadoEm: now,
  });

  return clientId;
};

export const updateClient = async (clientId: string, input: ClientFormValues) => {
  const sanitized = sanitizeClientInput(input);
  if (!hasAtLeastTwoNames(sanitized.nomeCompleto)) {
    throw new Error('Informe nome e sobrenome.');
  }
  const newId = nameToKey(sanitized.nomeCompleto);
  const now = Date.now();
  const currentRef = ref(database, `${CLIENTS_PATH}/${clientId}`);
  const snapshot = await get(currentRef);
  const persistedCreatedAt = snapshot.exists()
    ? (snapshot.val()?.criadoEm as number | undefined)
    : undefined;

  if (newId !== clientId) {
    const targetRef = ref(database, `${CLIENTS_PATH}/${newId}`);
    const collision = await get(targetRef);
    if (collision.exists()) {
      throw new Error('Já existe um cliente com esse nome completo.');
    }

    await set(targetRef, {
      ...sanitized,
      criadoEm: persistedCreatedAt ?? now,
      atualizadoEm: now,
    });
    await remove(currentRef);
    return newId;
  }

  await update(currentRef, {
    ...sanitized,
    atualizadoEm: now,
  });
  return clientId;
};

export const deleteClient = async (clientId: string) => {
  const targetRef = ref(database, `${CLIENTS_PATH}/${clientId}`);
  await remove(targetRef);
};
