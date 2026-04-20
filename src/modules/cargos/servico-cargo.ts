import { RepositorioCargo } from './repositorio-cargo';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioCargo();

export class ServicoCargo {
  async criarCargo(nome: string, permissoesIds: string[]) {
    const cargoExistente = await repositorio.buscarPorNome(nome);
    if (cargoExistente) {
      throw new ErroRegraNegocio('Já existe um cargo com este nome.');
    }

    return await repositorio.criar(nome, permissoesIds);
  }

  async obterCargos() {
    return await repositorio.listarTodos();
  }

  async editarCargo(id: string, nome: string, permissoesIds: string[]) {
    return await repositorio.atualizar(id, nome, permissoesIds);
  }
}
