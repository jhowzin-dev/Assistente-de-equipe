export interface Tarefa {
  id: string;
  titulo: string;
  vencimento: string;
  status: string;
  link: string;
}

export interface Deploy {
  pipeline: string;
  ambiente: string;
  status: string;
  versao: string;
  horario: string;
}

export interface Documento {
  id: string;
  titulo: string;
  resumo: string;
  link: string;
  atualizadoEm: string;
  tags: string[];
}

export interface Incidente {
  id: string;
  severidade: string;
  servico: string;
  status: string;
  responsavel: string;
  proximaAcao: string;
  abertoEm: string;
}

export interface ServicoStatus {
  nome: string;
  status: string;
  observacao: string;
}
