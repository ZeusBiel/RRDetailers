export type ServiceEntry = {
  id: string;
  descricao: string;
  valor: number;
  data?: string;
};

export type ClientRecord = {
  id: string; // normalized name acts as primary key
  nomeCompleto: string;
  nomeNormalizado: string;
  carro?: string;
  placa?: string;
  telefone?: string;
  servicos: ServiceEntry[];
  criadoEm?: number;
  atualizadoEm?: number;
};

export type ClientFormValues = {
  nomeCompleto: string;
  carro: string;
  placa: string;
  telefone: string;
  servicos: ServiceEntry[];
};
