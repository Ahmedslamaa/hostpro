export const dynamic = "force-dynamic";
/**
 * PATCH /api/v1/messages/threads/[id]/status
 * Update thread status: open | closed | archived
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthFromRequest, getTenantId } from '@/lib/auth-server';
import { requireWrite } from "@/lib/api-guard";

const VALID_STATUSES = ['open', 'closed', 'archived'];

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // SÉCURITÉ : tenant_id vient du JWT vérifié, jamais d'un header client.
    const w = await requireWrite(req);
    if (w instanceof NextResponse) return w;
    const auth = w.auth;
    const tenantId = getTenantId(req, auth);

    const { status } = await req.json();

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `status must be one of: ${VALID_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    // Verify thread belongs to this tenant
    const thread = await (db.messageThread.findUnique as any)({
      where: { id: params.id },
      select: { id: true, tenant_id: true }
    });

    if (!thread || thread.tenant_id !== tenantId) {
      return NextResponse.json(
        { error: 'Thread not found' },
        { status: 404 }
      );
    }

    // Update status
    const updated = await (db.messageThread.update as any)({
      where: { id: params.id },
      data: { status },
      select: { id: true, status: true }
    });

    return NextResponse.json({
      success: true,
      thread: updated
    });
  } catch (error) {
    console.error('PATCH /api/v1/messages/threads/[id]/status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
