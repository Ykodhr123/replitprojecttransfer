import { Router } from "express";
import { db, usersTable, userInterestsTable, interestsTable, matchesTable, messagesTable } from "@workspace/db";
import { eq, inArray, or, count } from "drizzle-orm";
import { SetupProfileBody, UpdateMeBody } from "@workspace/api-zod";

const router = Router();

const CURRENT_USER_ID = 1;

async function getUserWithInterests(userId: number) {
  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, userId),
  });
  if (!user) return null;
  const userInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, userId));
  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
    interestIds: userInterests.map((ui) => ui.interestId),
  };
}

router.get("/users/me", async (_req, res) => {
  const user = await getUserWithInterests(CURRENT_USER_ID);
  if (!user) return res.status(404).json({ error: "Not found" });
  return res.json(user);
});

router.post("/users/setup", async (req, res) => {
  const parsed = SetupProfileBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { name, city, latitude, longitude, bio, interestIds } = parsed.data;

  const existing = await db.query.usersTable.findFirst({
    where: eq(usersTable.id, CURRENT_USER_ID),
  });

  let user;
  if (existing) {
    [user] = await db
      .update(usersTable)
      .set({ name, city, latitude, longitude, bio })
      .where(eq(usersTable.id, CURRENT_USER_ID))
      .returning();
  } else {
    [user] = await db
      .insert(usersTable)
      .values({ id: CURRENT_USER_ID, name, city, latitude, longitude, bio })
      .returning();
  }

  await db.delete(userInterestsTable).where(eq(userInterestsTable.userId, user.id));
  if (interestIds.length > 0) {
    await db.insert(userInterestsTable).values(
      interestIds.map((iid) => ({ userId: user.id, interestId: iid }))
    );
  }

  const result = await getUserWithInterests(user.id);
  return res.status(201).json(result);
});

router.patch("/users/me", async (req, res) => {
  const parsed = UpdateMeBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const { interestIds, ...fields } = parsed.data;

  const updates: Record<string, unknown> = {};
  if (fields.name !== undefined) updates.name = fields.name;
  if (fields.city !== undefined) updates.city = fields.city;
  if (fields.latitude !== undefined) updates.latitude = fields.latitude;
  if (fields.longitude !== undefined) updates.longitude = fields.longitude;
  if (fields.bio !== undefined) updates.bio = fields.bio;

  if (Object.keys(updates).length > 0) {
    await db.update(usersTable).set(updates).where(eq(usersTable.id, CURRENT_USER_ID));
  }

  if (interestIds !== undefined) {
    await db.delete(userInterestsTable).where(eq(userInterestsTable.userId, CURRENT_USER_ID));
    if (interestIds.length > 0) {
      await db.insert(userInterestsTable).values(
        interestIds.map((iid) => ({ userId: CURRENT_USER_ID, interestId: iid }))
      );
    }
  }

  const result = await getUserWithInterests(CURRENT_USER_ID);
  return res.json(result);
});

router.get("/stats", async (_req, res) => {
  const [matchCount] = await db
    .select({ count: count() })
    .from(matchesTable)
    .where(or(eq(matchesTable.userId, CURRENT_USER_ID), eq(matchesTable.matchedUserId, CURRENT_USER_ID)));

  const [msgCount] = await db
    .select({ count: count() })
    .from(messagesTable)
    .where(eq(messagesTable.senderId, CURRENT_USER_ID));

  const userInterests = await db
    .select()
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, CURRENT_USER_ID));

  let topInterests: typeof interestsTable.$inferSelect[] = [];
  if (userInterests.length > 0) {
    topInterests = await db
      .select()
      .from(interestsTable)
      .where(inArray(interestsTable.id, userInterests.map((ui) => ui.interestId)));
  }

  return res.json({
    totalMatches: Number(matchCount?.count ?? 0),
    totalMessages: Number(msgCount?.count ?? 0),
    topInterests,
  });
});

export default router;
