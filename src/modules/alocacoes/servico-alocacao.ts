import { RepositorioAlocacao, CriarAlocacaoDTO } from './repositorio-alocacao';
import { ServicoProfessor } from '../professores/servico-professor';
import { RepositorioDisciplina } from '../disciplinas/repositorio-disciplina';
import { ErroRegraNegocio } from '@/lib/erros';
import { CalculadoraLotacao } from './calculadora-lotacao';

const repositorio = new RepositorioAlocacao();
const servicoProfessor = new ServicoProfessor();
const repositorioDisciplina = new RepositorioDisciplina();

export class ServicoAlocacao {
  async alocarProfessor(dados: CriarAlocacaoDTO) {
    // 1. Verificar disponibilidade legal do professor (Status e Ocorrências)
    const disponibilidade = await servicoProfessor.verificarDisponibilidade(dados.professorId);
    if (!disponibilidade.disponivel) {
      throw new ErroRegraNegocio(`Impossível alocar: ${disponibilidade.motivo}`);
    }

    // 2. Obter Detalhes do Professor e Disciplina
    const professor = await servicoProfessor.obterDetalhesProfessor(dados.professorId);
    const disciplina = await repositorioDisciplina.buscarPorId(dados.disciplinaId);
    if (!disciplina) throw new ErroRegraNegocio('Disciplina não encontrada.');

    // 3. Regra de Não Fragmentação (Item 2.3.9.5)
    // LP e MAT não podem ser divididos. Se alguém tentar alocar menos que o padrão da matriz.
    // Nota: O sistema trabalha em minutos. 7h/a = 350min (considerando 50min) ou conforme definido.
    // Vamos usar a validação simbólica por enquanto.
    if (!CalculadoraLotacao.validarNaoFragmentacao(disciplina.nome, disciplina.cargaHoraria)) {
       throw new ErroRegraNegocio(
         `Regra de Não Fragmentação: O componente ${disciplina.nome} deve ser lotado integralmente (sem divisão de carga horária) conforme Anexo II.`
       );
    }

    // 4. Verificar se a disciplina já possui professor na turma
    const conflito = await repositorio.buscarConflito(dados.professorId, dados.turmaId, dados.disciplinaId);
    if (conflito) {
      throw new ErroRegraNegocio('Conflito: Esta disciplina já possui um professor alocado nesta turma.');
    }

    // 5. Validar Carga Horária Total e Regra de 1/3 Planejamento (Anexo VI)
    // A carga máxima do professor (cargaHorariaMax) deve respeitar o regime (100h ou 200h)
    const distribuicao = CalculadoraLotacao.calcularDistribuicao(professor.cargaHorariaMax);
    
    const alocacoesAtuais = await repositorio.listarPorProfessor(dados.professorId);
    const cargaTotalAtual = alocacoesAtuais.reduce((total, a) => total + a.disciplina.cargaHoraria, 0);
    
    // O limite para alocação em SALA DE AULA é o que sobrou após o 1/3 de planejamento
    // Se cargaHorariaMax no banco for a carga TOTAL mensal (ex: 200h), convertemos para semanal.
    if (cargaTotalAtual + disciplina.cargaHoraria > distribuicao.salaAula * 60) { // considerando minutos
       throw new ErroRegraNegocio(
         `Limite de Sala de Aula atingido. Segundo o Anexo VI, para um regime de ${professor.cargaHorariaMax}min, o limite em sala é ${distribuicao.salaAula}h/semanais.`
       );
    }

    return await repositorio.criar(dados);
  }

  async listarAlocacoesTurma(turmaId: string) {
    return await repositorio.listarPorTurma(turmaId);
  }

  async removerAlocacao(id: string) {
    return await repositorio.remover(id);
  }

  /**
   * Sugere o melhor professor para uma carência baseado no Rank de Caucaia (2.2.4)
   */
  async sugerirProfessoresParaCarencia(turmaId: string, disciplinaId: string) {
    // 1. Buscar todos os professores habilitados para a disciplina
    // 2. Calcular Score para cada um
    // 3. Retornar ordenado
    // (Implementação futura integrada ao dashboard de lotação)
  }
}
