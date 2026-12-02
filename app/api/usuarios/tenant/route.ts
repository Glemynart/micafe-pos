import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebase-admin';
import { exigirAceptacionLegalVigente } from '@/functions/src/legal/enforcement';
import { esAdminTenantActivo, listarPerfilesMinimosTenant, type ContextoTenant } from './service';

export async function GET(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const contexto = await getAdminAuth().verifyIdToken(authorization.slice('Bearer '.length)) as ContextoTenant;
    if (typeof contexto.uid !== 'string' || typeof contexto.empresaId !== 'string' || contexto.rol !== 'admin') {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
    }

    const db = getAdminDb();
    const propia = await db.collection('membresias').doc(`${contexto.empresaId}_${contexto.uid}`).get();
    if (!esAdminTenantActivo(contexto, propia.data())) {
      return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });
    }
    try {
      await exigirAceptacionLegalVigente(db, contexto.empresaId as string);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'failed-precondition') {
        return NextResponse.json({ error: 'Se requiere aceptar los documentos del negocio', code: 'LEGAL_ACCEPTANCE_REQUIRED' }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ perfiles: await listarPerfilesMinimosTenant(db, contexto.empresaId) });
  } catch {
    return NextResponse.json({ error: 'No fue posible cargar los perfiles.' }, { status: 500 });
  }
}
