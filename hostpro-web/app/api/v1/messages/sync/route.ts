export const dynamic = "force-dynamic";
/**
 * POST /api/v1/messages/sync
 * Declencher la synchronisation des messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthFromRequest, getTenantId } from '@/lib/auth-server';
import { MessagingOrchestratorService } from '../services/messaging-orchestrator.service';
import { AirbnbMessagingService } from '../services/airbnb.service';
import { BookingMessagingService } from '../services/booking.service';
import { AbritelMessagingService } from '../services/abritel.service';
import { requireWrite } from "@/lib/api-guard";

export async function POST(req: NextRequest) {
  try {
    // SÉCURITÉ : tenant_id vient du JWT vérifié, jamais d'un header client.
    const w = await requireWrite(req);
    if (w instanceof NextResponse) return w;
    const auth = w.auth;
    const tenantId = getTenantId(req, auth);

    // propertyId is optional — sync all if omitted
    let propertyId: string | undefined;
    try {
      const body = await req.json();
      propertyId = body?.propertyId;
    } catch {
      propertyId = undefined;
    }

    // Anti-IDOR : la propriété ciblée doit appartenir au tenant du JWT.
    if (propertyId) {
      const property = await db.property.findFirst({ where: { id: propertyId, tenant_id: tenantId } });
      if (!property) return NextResponse.json({ error: 'Propriété introuvable' }, { status: 404 });
    }

    // Create services
    const airbnb = new AirbnbMessagingService('');
    const booking = new BookingMessagingService('');
    const abritel = new AbritelMessagingService('');

    // Create orchestrator
    const orchestrator = new MessagingOrchestratorService(db, airbnb, booking, abritel);

    // Trigger sync (if no propertyId, return success without syncing — UI-only trigger)
    if (!propertyId) {
      return NextResponse.json({ success: true, imported: 0, note: 'No propertyId — skipped platform sync' });
    }

    const result = await orchestrator.syncPropertyMessages(tenantId, propertyId);

    return NextResponse.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('POST /api/v1/messages/sync error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Sync failed' },
      { status: 500 }
    );
  }
}
