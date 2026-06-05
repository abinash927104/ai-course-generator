import { prisma } from "@/lib/prisma";

export async function getOrCreateGuestUser(userId?: string | null) {
  if (userId) {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (existing) return existing;
  }

  const email = `guest-${crypto.randomUUID()}@texttocourse.local`;

  return prisma.user.create({
    data: {
      email,
      name: "Guest Learner",
      isGuest: true,
    },
  });
}
