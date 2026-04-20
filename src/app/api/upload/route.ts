import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ erro: 'Nenhum arquivo enviado' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Garantir que a pasta public/uploads existe
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (e) {
      // Já existe ou erro permissão
    }

    // Gerar nome único
    const ext = file.name.split('.').pop();
    const filename = `${uuidv4()}.${ext}`;
    const path = join(uploadDir, filename);

    await writeFile(path, buffer);
    
    // Retornar a URL que o browser pode acessar
    const url = `/uploads/${filename}`;

    return NextResponse.json({ url });
  } catch (error) {
    console.error('Erro no upload:', error);
    return NextResponse.json({ erro: 'Falha interna no upload' }, { status: 500 });
  }
}
