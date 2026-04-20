import { RepositorioAluno, CriarAlunoDTO } from './repositorio-aluno';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioAluno();

export class ServicoAluno {
  async matricularAluno(dados: Omit<CriarAlunoDTO, 'matricula'>) {
    // Geração automática de matrícula: EDU + ANO + 0001
    const anoAtual = new Date().getFullYear();
    const ultimaMatriculaObj = await repositorio.obterUltimaMatricula();
    
    let novoNumero = 1;
    if (ultimaMatriculaObj) {
      const parts = ultimaMatriculaObj.matricula.match(/EDU\d{4}(\d+)/);
      if (parts && parts[1]) {
        novoNumero = parseInt(parts[1]) + 1;
      }
    }

    const matricula = `EDU${anoAtual}${novoNumero.toString().padStart(4, '0')}`;

    // Verificação de idade (Poderia ser movido para o módulo de turmas futuramente)
    const hoje = new Date();
    const idade = hoje.getFullYear() - dados.dataNascimento.getFullYear();
    if (idade < 3) {
      throw new ErroRegraNegocio('A idade mínima para matrícula é 3 anos.');
    }

    return await repositorio.criar({
      ...dados,
      matricula
    });
  }

  async listarAlunos() {
    return await repositorio.listarTodos();
  }

  async obterDetalhesAluno(id: string) {
    const aluno = await repositorio.buscarPorId(id);
    if (!aluno) {
      throw new ErroRegraNegocio('Aluno não encontrado.');
    }
    return aluno;
  }

  async editarAluno(id: string, dados: Partial<CriarAlunoDTO>) {
    await this.obterDetalhesAluno(id);
    return await repositorio.atualizar(id, dados);
  }

  async excluirAluno(id: string) {
    await this.obterDetalhesAluno(id);
    return await repositorio.excluir(id);
  }
}
