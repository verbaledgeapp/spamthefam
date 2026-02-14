"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Get overall analytics for the dashboard
 */
export async function getAnalytics() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Get overall stats
  const [totalParticipants, totalTests, activeParticipants, recentTests] =
    await Promise.all([
      // Total participants
      prisma.participant.count({
        where: {
          userId: session.user.id,
        },
      }),

      // Total tests
      prisma.testAction.count({
        where: {
          participant: {
            userId: session.user.id,
          },
        },
      }),

      // Active participants (received at least 1 test in last 30 days)
      prisma.participant.count({
        where: {
          userId: session.user.id,
          testActions: {
            some: {
              createdAt: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
              },
            },
          },
        },
      }),

      // Recent tests (last 7 days)
      prisma.testAction.count({
        where: {
          participant: {
            userId: session.user.id,
          },
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ]);

  // 3️⃣ Get status breakdown
  const statusBreakdown = await prisma.testAction.groupBy({
    by: ["status"],
    where: {
      participant: {
        userId: session.user.id,
      },
    },
    _count: {
      status: true,
    },
  });

  const statusCounts = statusBreakdown.reduce(
    (acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Calculate success/failure rates
  const sentTests =
    (statusCounts.SENT || 0) +
    (statusCounts.DELIVERED || 0) +
    (statusCounts.COMPLETED || 0);
  const clickedTests = statusCounts.COMPLETED || 0;
  const clickRate =
    sentTests > 0 ? Math.round((clickedTests / sentTests) * 100) : 0;
  const passRate =
    sentTests > 0
      ? Math.round(((sentTests - clickedTests) / sentTests) * 100)
      : 0;

  return {
    overview: {
      totalParticipants,
      totalTests,
      activeParticipants,
      recentTests,
      clickRate,
      passRate,
    },
    statusCounts,
  };
}

/**
 * Get test activity over time (last 30 days)
 */
export async function getTestActivityOverTime() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const tests = await prisma.testAction.findMany({
    where: {
      participant: {
        userId: session.user.id,
      },
      createdAt: {
        gte: thirtyDaysAgo,
      },
    },
    select: {
      createdAt: true,
      status: true,
      sentAt: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  // Group by date
  const activityByDate = new Map<
    string,
    { sent: number; clicked: number; total: number }
  >();

  // Initialize all 30 days
  for (let i = 29; i >= 0; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const dateKey = date.toISOString().split("T")[0];
    activityByDate.set(dateKey, { sent: 0, clicked: 0, total: 0 });
  }

  // Populate with actual data
  tests.forEach((test) => {
    const dateKey = test.createdAt.toISOString().split("T")[0];
    const data = activityByDate.get(dateKey);
    if (data) {
      data.total++;
      if (["SENT", "DELIVERED", "COMPLETED"].includes(test.status)) {
        data.sent++;
      }
      if (test.status === "COMPLETED") {
        data.clicked++;
      }
    }
  });

  return Array.from(activityByDate.entries()).map(([date, data]) => ({
    date,
    ...data,
  }));
}

/**
 * Get most vulnerable participants (highest click rates)
 */
export async function getMostVulnerableParticipants() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const participants = await prisma.participant.findMany({
    where: {
      userId: session.user.id,
      testActions: {
        some: {}, // Only participants with at least one test
      },
    },
    include: {
      testActions: {
        select: {
          status: true,
        },
      },
      group: {
        select: {
          name: true,
        },
      },
    },
  });

  // Calculate click rate for each participant
  const participantsWithStats = participants
    .map((p) => {
      const totalTests = p.testActions.length;
      const sentTests = p.testActions.filter((t) =>
        ["SENT", "DELIVERED", "COMPLETED"].includes(t.status),
      ).length;
      const clickedTests = p.testActions.filter(
        (t) => t.status === "COMPLETED",
      ).length;
      const clickRate =
        sentTests > 0 ? Math.round((clickedTests / sentTests) * 100) : 0;

      return {
        id: p.id,
        name: p.name,
        email: p.email,
        groupName: p.group?.name || "No Group",
        totalTests,
        sentTests,
        clickedTests,
        clickRate,
      };
    })
    .filter((p) => p.sentTests > 0) // Only include participants with sent tests
    .sort((a, b) => b.clickRate - a.clickRate) // Sort by click rate descending
    .slice(0, 10); // Top 10

  return participantsWithStats;
}

/**
 * Get top performing participants (lowest click rates)
 */
export async function getTopPerformingParticipants() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const participants = await prisma.participant.findMany({
    where: {
      userId: session.user.id,
      testActions: {
        some: {
          status: {
            in: ["SENT", "DELIVERED", "COMPLETED"],
          },
        },
      },
    },
    include: {
      testActions: {
        select: {
          status: true,
        },
      },
      group: {
        select: {
          name: true,
        },
      },
    },
  });

  const participantsWithStats = participants
    .map((p) => {
      const totalTests = p.testActions.length;
      const sentTests = p.testActions.filter((t) =>
        ["SENT", "DELIVERED", "COMPLETED"].includes(t.status),
      ).length;
      const clickedTests = p.testActions.filter(
        (t) => t.status === "COMPLETED",
      ).length;
      const clickRate =
        sentTests > 0 ? Math.round((clickedTests / sentTests) * 100) : 0;

      return {
        id: p.id,
        name: p.name,
        email: p.email,
        groupName: p.group?.name || "No Group",
        totalTests,
        sentTests,
        clickedTests,
        clickRate,
      };
    })
    .filter((p) => p.sentTests >= 3) // Only include participants with at least 3 sent tests
    .sort((a, b) => a.clickRate - b.clickRate) // Sort by click rate ascending
    .slice(0, 10); // Top 10

  return participantsWithStats;
}

/**
 * Get brand effectiveness (which brands are most clicked)
 */
export async function getBrandEffectiveness() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const tests = await prisma.testAction.findMany({
    where: {
      participant: {
        userId: session.user.id,
      },
      status: {
        in: ["SENT", "DELIVERED", "COMPLETED"],
      },
    },
    include: {
      template: {
        include: {
          brand: {
            select: {
              id: true,
              name: true,
              category: true,
            },
          },
        },
      },
    },
  });

  // Group by brand
  const brandStats = new Map<
    string,
    {
      brandId: string;
      brandName: string;
      category: string;
      totalTests: number;
      clickedTests: number;
      clickRate: number;
    }
  >();

  tests.forEach((test) => {
    const brandId = test.template.brand?.id || "unknown";
    const brandName = test.template.brand?.name || "Unknown";
    const category = test.template.brand?.category || "General";

    if (!brandStats.has(brandId)) {
      brandStats.set(brandId, {
        brandId,
        brandName,
        category,
        totalTests: 0,
        clickedTests: 0,
        clickRate: 0,
      });
    }

    const stats = brandStats.get(brandId)!;
    stats.totalTests++;
    if (test.status === "COMPLETED") {
      stats.clickedTests++;
    }
  });

  // Calculate click rates and sort
  return Array.from(brandStats.values())
    .map((stats) => ({
      ...stats,
      clickRate:
        stats.totalTests > 0
          ? Math.round((stats.clickedTests / stats.totalTests) * 100)
          : 0,
    }))
    .filter((stats) => stats.totalTests >= 3) // Only brands with at least 3 tests
    .sort((a, b) => b.clickRate - a.clickRate) // Sort by effectiveness (click rate)
    .slice(0, 10); // Top 10
}

/**
 * Get group performance comparison
 */
export async function getGroupPerformance() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const groups = await prisma.group.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      participants: {
        include: {
          testActions: {
            select: {
              status: true,
            },
          },
        },
      },
    },
  });

  return groups.map((group) => {
    const totalParticipants = group.participants.length;
    const allTests = group.participants.flatMap((p) => p.testActions);
    const totalTests = allTests.length;
    const sentTests = allTests.filter((t) =>
      ["SENT", "DELIVERED", "COMPLETED"].includes(t.status),
    ).length;
    const clickedTests = allTests.filter(
      (t) => t.status === "COMPLETED",
    ).length;
    const clickRate =
      sentTests > 0 ? Math.round((clickedTests / sentTests) * 100) : 0;

    return {
      id: group.id,
      name: group.name,
      totalParticipants,
      totalTests,
      sentTests,
      clickedTests,
      clickRate,
    };
  });
}

/**
 * Get recent activity feed
 */
export async function getRecentActivity(limit: number = 20) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const recentTests = await prisma.testAction.findMany({
    where: {
      participant: {
        userId: session.user.id,
      },
    },
    include: {
      participant: {
        select: {
          name: true,
          email: true,
        },
      },
      template: {
        include: {
          brand: {
            select: {
              name: true,
            },
          },
        },
      },
      events: {
        orderBy: {
          occurredAt: "desc",
        },
        take: 1,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
  });

  return recentTests.map((test) => ({
    id: test.id,
    participantName: test.participant.name,
    participantEmail: test.participant.email,
    brandName: test.template.brand?.name || "Unknown",
    status: test.status,
    medium: test.medium,
    createdAt: test.createdAt,
    sentAt: test.sentAt,
    lastEvent: test.events[0]
      ? {
          type: test.events[0].type,
          occurredAt: test.events[0].occurredAt,
        }
      : null,
  }));
}
