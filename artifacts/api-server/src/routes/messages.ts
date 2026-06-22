import { Router } from "express";
import { db, messagesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { SendMessageBody } from "@workspace/api-zod";
import { requireAuth, requireDbUser } from "../middlewares/requireAuth";

const router = Router();

router.get("/matches/:matchId/messages", requireAuth, requireDbUser, async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);
  if (isNaN(matchId)) return res.status(400).json({ error: "Invalid matchId" });

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.matchId, matchId))
    .orderBy(asc(messagesTable.sentAt));

  return res.json(
    messages.map((m) => ({
      ...m,
      sentAt: m.sentAt.toISOString(),
    }))
  );
});

router.post("/matches/:matchId/messages", requireAuth, requireDbUser, async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);
  if (isNaN(matchId)) return res.status(400).json({ error: "Invalid matchId" });

  const dbUserId: number = (req as any).dbUserId;

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }

  const [message] = await db
    .insert(messagesTable)
    .values({
      matchId,
      senderId: dbUserId,
      content: parsed.data.content,
    })
    .returning();

  return res.status(201).json({
    ...message,
    sentAt: message.sentAt.toISOString(),
  });
});

export default router;
