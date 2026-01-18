import {
  DataSnapshot,
  get,
  onValue,
  push,
  ref,
  remove,
  set,
} from 'firebase/database';

import { database } from './firebase';

const SERVICES_PATH = 'catalogoServicos';

export type CatalogService = {
  id: string;
  nome: string;
};

const mapSnapshotToServices = (snapshot: DataSnapshot): CatalogService[] => {
  const data = snapshot.val() as Record<string, any> | null;
  if (!data) return [];
  return Object.entries(data)
    .map(([id, value]) => ({
      id,
      nome: String((value as any)?.nome ?? ''),
    }))
    .filter((item) => item.nome.trim())
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt', { sensitivity: 'base' }));
};

export const subscribeToCatalog = (
  onChange: (services: CatalogService[]) => void,
  onError?: (message: string) => void,
) => {
  const servicesRef = ref(database, SERVICES_PATH);
  const unsubscribe = onValue(
    servicesRef,
    (snapshot) => {
      const services = mapSnapshotToServices(snapshot);
      onChange(services);
    },
    (error) => onError?.(error.message),
  );
  return unsubscribe;
};

export const addCatalogService = async (name: string) => {
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Informe um nome de serviço.');
  const servicesRef = ref(database, SERVICES_PATH);
  const newRef = push(servicesRef);
  await set(newRef, { nome: trimmed });
};

export const deleteCatalogService = async (id: string) => {
  const target = ref(database, `${SERVICES_PATH}/${id}`);
  await remove(target);
};
