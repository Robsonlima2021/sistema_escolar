import { RepositorioProfessor, CriarProfessorDTO } from './repositorio-professor';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioProfessor();

export class ServicoProfessor {
  async contratarProfessor(dados: CriarProfessorDTO) {
    // Validação de carga horária máxima permitida pela LDB/Instituição (ex: 40h)
    // 40h * 60min = 2400min
    if (dados.cargaHorariaMax > 2400) {
      throw new ErroRegraNegocio('A carga horária máxima semanal permitida é de 40 horas.');
    }

    // Verificar se já existe professor com este e-mail
    const professores = await repositorio.listarTodos();
    if (professores.some(p => p.pessoa.usuario?.email === dados.email)) {
      throw new ErroRegraNegocio('E-mail já cadastrado para outro professor.');
    }

    return await repositorio.criar(dados);
  }

  async listarProfessores() {
    return await repositorio.listarTodos();
  }

  async obterDetalhesProfessor(id: string) {
    const professor = await repositorio.buscarPorId(id);
    if (!professor) {
      throw new ErroRegraNegocio('Professor não encontrado.');
    }
    return professor;
  }

  async exonerarProfessor(id: string, portaria: string) {
    const professor = await this.obterDetalhesProfessor(id);
    
    await repositorio.atualizarStatus(id, 'EXONERADO');
    await repositorio.registrarOcorrencia({
      professorId: id,
      tipo: 'EXONERACAO',
      documento: portaria,
      descricao: 'Exoneração de ofício conforme publicação em diário oficial.',
      data: new Date(),
      bloqueiaAlocacao: true
    });

    return { mensagem: `Professor ${professor.pessoa.nome} exonerado com sucesso.` };
  }

  async afastarPorAbandono(id: string, edital: string) {
    const professor = await this.obterDetalhesProfessor(id);
    
    await repositorio.atualizarStatus(id, 'AFASTADO');
    await repositorio.registrarOcorrencia({
      professorId: id,
      tipo: 'PAD',
      documento: edital,
      descricao: 'Afastamento preventivo por Abandono de Cargo conforme Edital de Citação.',
      data: new Date(),
      bloqueiaAlocacao: true
    });

    return { mensagem: `Processo de abandono iniciado para ${professor.pessoa.nome}.` };
  }

  async verificarDisponibilidade(id: string) {
    const professor = await repositorio.buscarPorId(id);
    if (!professor) throw new ErroRegraNegocio('Professor não encontrado.');

    if (professor.status !== 'ATIVO') {
      return { 
        disponivel: false, 
        motivo: `O professor possui status ${professor.status}.` 
      };
    }

    const bloqueio = professor.ocorrencias.find(o => o.bloqueiaAlocacao);
    if (bloqueio) {
      return { 
        disponivel: false, 
        motivo: `Bloqueio funcional: ${bloqueio.tipo} (${bloqueio.documento}).` 
      };
    }

    return { disponivel: true };
  }

  async editarProfessor(id: string, dados: Partial<CriarProfessorDTO>) {
    await this.obterDetalhesProfessor(id);

    if (dados.cargaHorariaMax !== undefined && dados.cargaHorariaMax > 2400) {
      throw new ErroRegraNegocio('A carga horária máxima semanal permitida é de 40 horas.');
    }

    if (dados.email) {
      const professores = await repositorio.listarTodos();
      if (professores.some(p => p.pessoa.usuario?.email === dados.email && p.id !== id)) {
        throw new ErroRegraNegocio('E-mail já cadastrado para outro professor.');
      }
    }

    return await repositorio.atualizar(id, dados);
  }

  async excluirProfessor(id: string) {
    // Para professor, "excluir" (desativar) é o mesmo que exonerar sem portaria específica (ou com padrão)
    return await this.exonerarProfessor(id, 'DESATIVACAO_SISTEMA');
  }
}
