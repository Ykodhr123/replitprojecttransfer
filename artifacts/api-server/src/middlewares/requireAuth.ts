import { getAuth } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request, Response, NextFunction } from "express";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  (req as any).clerkId = auth.userId;
  next();
};

export const requireDbUser = async (req: Request, res: Response, next: NextFunction) => {
  const clerkId: string = (req as any).clerkId;
  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.clerkId, clerkId),
  });
  if (!user) {
    return res.status(401).json({ error: "Profile not set up" });
  }
  (req as any).dbUserId = user.id;
  next();
};
