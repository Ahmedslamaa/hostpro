export const dynamic = "force-dynamic";
/**
 * GET /api/v1/messages/threads
 * Lister les conversations avec filtrage et pagination
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthFromRequest, getTenantId } from '@/lib/auth-server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // SÉCURITÉ : tenant_id doit venir du JWT vérifié, jamais d'un header client —
    // un header x-tenant-id arbitraire permettait de lire les conversations de
    // n'importe quel tenant sans authentification.
    const auth = getAuthFromRequest(req);
    if (!auth) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    const tenantId = getTenantId(req, auth);

    const propertyId = searchParams.get('property_id');
    const status = searchParams.get('status') || 'open';
    const platformFilter = searchParams.get('platform');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const searchQuery = searchParams.get('search') || '';

    // Construire le filtre
    const where: any = {
      tenant_id: tenantId,
      status
    };

    if (propertyId) {
      where.property_id = propertyId;
    }

    if (searchQuery) {
      where.OR = [
        { guest_name: { contains: searchQuery, mode: 'insensitive' } },
        { guest_email: { contains: searchQuery, mode: 'insensitive' } }
      ];
    }

    if (platformFilter) {
      where.platformIntegration = { platform: platformFilter };
    }

    // Récupérer le total pour la pagination
    const total = await db.messageThread.count({ where });

    // Recuperer les threads
    // @ts-ignore - Prisma types not fully generated
    const threads: any = await (db.messageThread.findMany as any)({
      where,
      include: {
        messages: {
          take: 1,
          orderBy: { sent_at: 'desc' }
        },
        platformIntegration: true
      },
      orderBy: { last_message_at: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });

    // Formater la réponse
    const formattedThreads = threads.map((thread: any) => ({
      id: thread.id,
      guestName: thread.guest_name,
      guestEmail: thread.guest_email,
      platform: thread.platformIntegration?.platform || 'direct',
      unreadCount: thread.unread_count,
      lastMessageAt: thread.last_message_at?.toISOString() || null,
      preview: thread.messages[0]?.body?.slice(0, 100) || '',
      status: thread.status
    }));

    return NextResponse.json({
      threads: formattedThreads,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('GET /api/v1/messages/threads error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
