import { Router } from "express";
import { db } from "@workspace/db";
import { interestsTable } from "@workspace/db";

const router = Router();

router.get("/interests", async (_req, res) => {
  const interests = await db.select().from(interestsTable);
  return res.json(interests);
});

export default router;
