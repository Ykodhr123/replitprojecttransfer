import { Router } from "express";
import { db, usersTable, userInterestsTable, matchesTable, interestsTable, messagesTable } from "@workspace/db";
import { eq, or, and, gte, inArray, count, desc } from "drizzle-orm";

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

async function buildMatchResponse(match: typeof matchesTable.$inferSelect) {
  const otherId =
    match.userId === CURRENT_USER_ID ? match.matchedUserId : match.userId;
  const matchedUser = await getUserWithInterests(otherId);

  const myInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, CURRENT_USER_ID));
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

const DAILY_SPIN_LIMIT = 4;

router.get("/matches/today", async (_req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const matches = await db
    .select()
    .from(matchesTable)
    .where(
      and(
        or(
          eq(matchesTable.userId, CURRENT_USER_ID),
          eq(matchesTable.matchedUserId, CURRENT_USER_ID)
        ),
        gte(matchesTable.matchedAt, todayStart)
      )
    )
    .orderBy(desc(matchesTable.matchedAt))
    .limit(1);

  if (matches.length === 0) return res.status(404).json({ error: "No match today yet" });
  return res.json(await buildMatchResponse(matches[0]));
});

router.post("/matches/spin", async (_req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayMatches = await db
    .select()
    .from(matchesTable)
    .where(
      and(
        or(
          eq(matchesTable.userId, CURRENT_USER_ID),
          eq(matchesTable.matchedUserId, CURRENT_USER_ID)
        ),
        gte(matchesTable.matchedAt, todayStart)
      )
    );

  if (todayMatches.length >= DAILY_SPIN_LIMIT) {
    return res.status(409).json({ error: `You've used all ${DAILY_SPIN_LIMIT} spins for today` });
  }

  const alreadyMatchedToday = new Set(
    todayMatches.map((m) =>
      m.userId === CURRENT_USER_ID ? m.matchedUserId : m.userId
    )
  );

  const myInterests = await db
    .select({ interestId: userInterestsTable.interestId })
    .from(userInterestsTable)
    .where(eq(userInterestsTable.userId, CURRENT_USER_ID));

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
        .filter((id) => id !== CURRENT_USER_ID && !alreadyMatchedToday.has(id))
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
      userId: CURRENT_USER_ID,
      matchedUserId: randomId,
      expiresAt,
    })
    .returning();

  return res.status(201).json(await buildMatchResponse(match));
});

router.get("/matches/history", async (_req, res) => {
  const matches = await db
    .select()
    .from(matchesTable)
    .where(
      or(
        eq(matchesTable.userId, CURRENT_USER_ID),
        eq(matchesTable.matchedUserId, CURRENT_USER_ID)
      )
    )
    .orderBy(desc(matchesTable.matchedAt));

  const results = await Promise.all(matches.map(buildMatchResponse));
  return res.json(results);
});

export default router;
