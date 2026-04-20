import { Professor, Pessoa } from '@prisma/client';

export interface DistribuicaoCarga {
  semanalTotal: number;
  salaAula: number;
  planejamento: number;
}

export class CalculadoraLotacao {
  /**
   * Calcula a distribuição de carga horária baseada no Anexo VI
   * Regra: 1/3 da carga horária semanal é destinada ao planejamento.
   */
  static calcularDistribuicao(cargaMensal: number): DistribuicaoCarga {
    // Horas semanais = Horas mensais / 5 (padrão MEC/Caucaia)
    const semanalTotal = Math.round(cargaMensal / 5);
    const planejamento = Math.floor(semanalTotal / 3);
    const salaAula = semanalTotal - planejamento;

    return {
      semanalTotal,
      salaAula,
      planejamento
    };
  }

  /**
   * Implementa os critérios de desempate da Regra 2.2.4
   * Retorna um score para comparação.
   */
  static calcularScoreDesempate(professor: any): number {
    let score = 0;

    // a) Maior tempo na instituição (Peso 10^8)
    if (professor.dataAdmissaoInstituicao) {
      const anos = new Date().getFullYear() - new Date(professor.dataAdmissaoInstituicao).getFullYear();
      score += anos * 100000000;
    }

    // b) Maior tempo na rede (Peso 10^6)
    if (professor.dataAdmissaoRede) {
      const anos = new Date().getFullYear() - new Date(professor.dataAdmissaoRede).getFullYear();
      score += anos * 1000000;
    }

    // c) Maior titulação (Peso 10^4)
    // Níveis: DOUTOR (4), MESTRE (3), ESPECIALISTA (2), GRADUADO (1)
    const titulos: Record<string, number> = {
      'DOUTORADO': 4,
      'MESTRADO': 3,
      'ESPECIALIZACAO': 2,
      'GRADUACAO': 1
    };
    score += (titulos[professor.titulacao.toUpperCase()] || 0) * 10000;

    // d) Proximidade de domicílio (Peso 10^2)
    // Simulado: Se cadastrado lat/long e próximo à escola (Lógica a ser expandida)
    if (professor.proximidadeScore) {
       score += professor.proximidadeScore * 100;
    }

    // e) Maior idade (Peso 1)
    if (professor.pessoa?.dataNascimento) {
      const idade = new Date().getFullYear() - new Date(professor.pessoa.dataNascimento).getFullYear();
      score += idade;
    }

    return score;
  }

  /**
   * Valida se uma alocação de componente curricular (ex: LP 7h) 
   * respeita a regra de não fragmentação (Item 2.3.9.5)
   */
  static validarNaoFragmentacao(componente: string, horas: number): boolean {
    const regrasFixas: Record<string, number> = {
      'LINGUA PORTUGUESA': 7,
      'MATEMATICA': 6
    };

    const nomeNormalizado = componente.toUpperCase();
    if (regrasFixas[nomeNormalizado]) {
      // Se for LP ou MAT, a carga deve ser exatamente a da matriz para um único professor
      return horas === regrasFixas[nomeNormalizado];
    }

    return true;
  }
}
