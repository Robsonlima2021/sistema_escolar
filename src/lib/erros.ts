export class AppError extends Error {
  public readonly codigo: number;

  constructor(mensagem: string, codigo: number = 400) {
    super(mensagem);
    this.codigo = codigo;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ErroRegraNegocio extends AppError {
  constructor(mensagem: string) {
    super(mensagem, 422);
    Object.setPrototypeOf(this, ErroRegraNegocio.prototype);
  }
}
