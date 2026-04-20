import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { compararSenha, gerarToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, senha } = await request.json();

    if (!email || !senha) {
      return NextResponse.json(
        { erro: 'E-mail e senha são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar usuário e cargo
    const usuario = await prisma.usuario.findUnique({
      where: { email },
      include: { cargo: true }
    });

    if (!usuario) {
      return NextResponse.json(
        { erro: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    // Verificar senha
    const senhaValida = await compararSenha(senha, usuario.senha);
    if (!senhaValida) {
      return NextResponse.json(
        { erro: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    // Gerar token
    const token = gerarToken({
      id: usuario.id,
      email: usuario.email,
      nome: usuario.nome,
      cargo: usuario.cargo.nome
    });

    // Configurar cookie de sessão
    const cookieStore = await cookies();
    cookieStore.set('school_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 horas
      path: '/',
    });

    return NextResponse.json({
      sucesso: true,
      usuario: {
        nome: usuario.nome,
        email: usuario.email,
        cargo: usuario.cargo.nome
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    return NextResponse.json(
      { erro: 'Erro interno no servidor' },
      { status: 500 }
    );
  }
}
