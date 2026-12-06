import { db } from "@/lib/db";
import type { Reservation } from "@prisma/client";

/**
 * Moteur d'exécution des automatisations — un seul couple trigger/action est
 * réellement câblé pour l'instant : "reservation_confirmed" → "create_cleaning_task".
 * N'ajoute PAS de nouveaux triggers/actions à l'UI sans les câbler ici d'abord :
 * l'instruction du projet interdit une UI qui "enregistre des règles qui ne
 * s'exécutent jamais".
 */

export type Trigger = "reservation_confirmed";
export type Action = "create_cleaning_task";

export async function runWorkflowsForTrigger(
  tenantId: string,
  trigger: Trigger,
  reservation: Reservation
): Promise<void> {
  const workflows = await db.workflow.findMany({
    where: {
      tenant_id: tenantId,
      trigger,
      enabled: true,
      OR: [{ property_id: null }, { property_id: reservation.property_id }],
    },
  });

  for (const workflow of workflows) {
    try {
      await executeAction(workflow.action as Action, reservation);
      // Idempotence : la contrainte unique (workflow_id, reservation_id) empêche
      // un doublon si le même événement redéclenche l'exécution.
      await db.workflowRun.create({
        data: { workflow_id: workflow.id, reservation_id: reservation.id, status: "success" },
      });
    } catch (e) {
      const isDuplicate = e instanceof Error && e.message.includes("Unique constraint");
      if (isDuplicate) continue; // déjà exécuté pour cette réservation — pas une erreur
      console.error(`[workflows] échec exécution ${workflow.id} (${workflow.action})`, e instanceof Error ? e.message : e);
      await db.workflowRun
        .create({
          data: {
            workflow_id: workflow.id,
            reservation_id: reservation.id,
            status: "error",
            detail: e instanceof Error ? e.message.slice(0, 500) : "Erreur inconnue",
          },
        })
        .catch(() => null); // si l'erreur initiale venait déjà du doublon, ignore silencieusement
    }
  }
}

async function executeAction(action: Action, reservation: Reservation): Promise<void> {
  switch (action) {
    case "create_cleaning_task": {
      await db.task.create({
        data: {
          tenant_id: reservation.tenant_id,
          property_id: reservation.property_id,
          title: `Ménage — départ ${reservation.guest_name}`,
          type: "cleaning",
          status: "pending",
          priority: "normal",
          due_date: reservation.check_out,
          notes: `Créée automatiquement par automatisation suite à la réservation ${reservation.reference ?? reservation.id}.`,
        },
      });
      break;
    }
    default:
      throw new Error(`Action non implémentée: ${action}`);
  }
}
