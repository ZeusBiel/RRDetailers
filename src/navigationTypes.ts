import { ClientRecord } from './types';

export type RootStackParamList = {
  Login: undefined;
  Clients: undefined;
  ClientForm: { client?: ClientRecord } | undefined;
  Services: undefined;
};
