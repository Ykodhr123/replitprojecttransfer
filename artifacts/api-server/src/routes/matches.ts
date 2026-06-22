import { Router } from "express";
import { db, usersTable, userInterestsTable, matchesTable, interestsTable, messagesTable } from "@workspace/db";
import { eq, or, and, gte, inArray, count, desc } from "drizzle-orm";
import { requireAuth, requireDbUser } from "../middlewares/requireAuth";

const router = Router();

const DAILY_SPIN_LIMIT = 4;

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

async function buildMatchResponse(match: typeof matchesTable.$inferSelect, currentUserId: number) {
  const otherId = match.userId === currentUserId ? match.matchedUserId : match.userId;
  const matchedUser = await getUserWithInterests(otherId);

  const myInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, currentUserId));
  const theirInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, otherId));

  const myIds = new Set(myInterests.map((i) => i.interestId));
  const sharedIds = theirInterests
    .filter((i) => myIds.has(i.interestId))
    .map((i) => i.interestId);

  let sharedInterests: typeof interestsTable.$inferSelect[] = [];
  if (sharedIds.length > 0) {
    sharedInterests = await db
      .select()
      .from(interestsTable)
      .where(inArray(interestsTable.id, sharedIds));
  }

  const [msgCount] = await db
    .select({ count: count() })
    .from(messagesTable)
    .where(eq(messagesTable.matchId, match.id));

  return {
    id: match.id,
    userId: match.userId,
    matchedUserId: match.matchedUserId,
    matchedUser,
    sharedInterests,
    matchedAt: match.matchedAt.toISOString(),
    expiresAt: match.expiresAt.toISOString(),
    messageCount: Number(msgCount?.count ?? 0),
  };
}

router.get("/matches/today", requireAuth, requireDbUser, async (req, res) => {
  const dbUserId: number = (req as any).dbUserId;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const matches = await db
    .select()
    .from(matchesTable)
    .where(
      and(
        or(
          eq(matchesTable.userId, dbUserId),
          eq(matchesTable.matchedUserId, dbUserId)
        ),
        gte(matchesTable.matchedAt, todayStart)
      )
    )
    .orderBy(desc(matchesTable.matchedAt))
    .limit(1);

  if (matches.length === 0) return res.status(404).json({ error: "No match today yet" });
  return res.json(await buildMatchResponse(matches[0], dbUserId));
});

router.post("/matches/spin", requireAuth, requireDbUser, async (req, res) => {
  const dbUserId: number = (req as any).dbUserId;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayMatches = await db
    .select()
    .from(matchesTable)
    .where(
      and(
        or(
          eq(matchesTable.userId, dbUserId),
          eq(matchesTable.matchedUserId, dbUserId)
        ),
        gte(matchesTable.matchedAt, todayStart)
      )
    );

  if (todayMatches.length >= DAILY_SPIN_LIMIT) {
    return res.status(409).json({ error: `You've used all ${DAILY_SPIN_LIMIT} spins for today` });
  }

  const alreadyMatchedToday = new Set(
    todayMatches.map((m) =>
      m.userId === dbUserId ? m.matchedUserId : m.userId
    )
  );

  const myInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, dbUserId));

  if (myInterests.length === 0) {
    return res.status(400).json({ error: "Set up your profile with interests first" });
  }

  const myInterestIds = myInterests.map((i) => i.interestId);

  const candidateInterests = await db
    .select({ userId: userInterestsTable.userId })
    .from(userInterestsTable)
    .where(inArray(userInterestsTable.interestId, myInterestIds));

  const candidateIds = [
    ...new Set(
      candidateInterests
        .map((c) => c.userId)
        .filter((id) => id !== dbUserId && !alreadyMatchedToday.has(id))
    ),
  ];

  if (candidateIds.length === 0) {
    return res.status(404).json({ error: "No matches found. Try adding more interests!" });
  }

  const randomId = candidateIds[Math.floor(Math.random() * candidateIds.length)];

  const expiresAt = new Date();
  expiresAt.setHours(23, 59, 59, 999);

  const [match] = await db
    .insert(matchesTable)
    .values({
      userId: dbUserId,
      matchedUserId: randomId,
      expiresAt,
    })
    .returning();

  return res.status(201).json(await buildMatchResponse(match, dbUserId));
});

router.get("/matches/history", requireAuth, requireDbUser, async (req, res) => {
  const dbUserId: number = (req as any).dbUserId;

  const matches = await db
    .select()
    .from(matchesTable)
    .where(
      or(
        eq(matchesTable.userId, dbUserId),
        eq(matchesTable.matchedUserId, dbUserId)
      )
    )
    .orderBy(desc(matchesTable.matchedAt));

  const results = await Promise.all(matches.map((m) => buildMatchResponse(m, dbUserId)));
  return res.json(results);
});

export default router;
