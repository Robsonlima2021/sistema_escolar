import { RepositorioDisciplina, CriarDisciplinaDTO } from './repositorio-disciplina';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioDisciplina();

export class ServicoDisciplina {
  async criarDisciplina(dados: CriarDisciplinaDTO) {
    const existe = await repositorio.buscarPorCodigo(dados.codigo);
    if (existe) {
      throw new ErroRegraNegocio(`Já existe uma disciplina cadastrada com o código ${dados.codigo}.`);
    }

    if (dados.cargaHoraria <= 0) {
      throw new ErroRegraNegocio('A carga horária deve ser maior que zero.');
    }

    return await repositorio.criar(dados);
  }

  async listarDisciplinas() {
    return await repositorio.listarTodas();
  }

  async obterDetalhes(id: string) {
    const disciplina = await repositorio.buscarPorId(id);
    if (!disciplina) {
      throw new ErroRegraNegocio('Disciplina não encontrada.');
    }
    return disciplina;
  }

  async editarDisciplina(id: string, dados: Partial<CriarDisciplinaDTO>) {
    const disciplina = await this.obterDetalhes(id);
    
    if (dados.codigo && dados.codigo !== disciplina.codigo) {
      const existe = await repositorio.buscarPorCodigo(dados.codigo);
      if (existe) {
        throw new ErroRegraNegocio(`Já existe outra disciplina cadastrada com o código ${dados.codigo}.`);
      }
    }

    if (dados.cargaHoraria !== undefined && dados.cargaHoraria <= 0) {
      throw new ErroRegraNegocio('A carga horária deve ser maior que zero.');
    }

    return await repositorio.atualizar(id, dados);
  }

  async excluirDisciplina(id: string) {
    await this.obterDetalhes(id);
    return await repositorio.excluir(id);
  }
}
