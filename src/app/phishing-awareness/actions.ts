"use server";

import prisma from "@/lib/prisma";
//import { revalidatePath } from "next/cache";

/**
 * Self-signup for phishing awareness training
 * Anyone can sign up themselves to receive phishing tests
 */
export async function selfSignup(formData: FormData) {
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim() || null;
  const consent = formData.get("consent")?.toString() === "true";

  // Validate input
  if (!name) throw new Error("Name is required");
  if (!email) throw new Error("Email is required");
  if (!consent) throw new Error("You must consent to receive phishing tests");

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Invalid email format");
  }

  // Check if email already exists
  const existing = await prisma.participant.findFirst({
    where: {
      email: email.toLowerCase(),
    },
  });

  if (existing) {
    throw new Error(
      "This email is already registered. Check your inbox for phishing tests!",
    );
  }

  // Get or create a "Self-Signup" user (system account)
  let systemUser = await prisma.user.findFirst({
    where: {
      email: "system@phishing-awareness.internal",
    },
  });

  if (!systemUser) {
    // Create system user for self-signups
    systemUser = await prisma.user.create({
      data: {
        id: "system-self-signup",
        name: "Self-Signup System",
        email: "system@phishing-awareness.internal",
        emailVerified: true,
      },
    });
  }

  // Get or create "Self-Signup" group
  let selfSignupGroup = await prisma.group.findFirst({
    where: {
      name: "Self-Signup",
      userId: systemUser.id,
    },
  });

  if (!selfSignupGroup) {
    selfSignupGroup = await prisma.group.create({
      data: {
        name: "Self-Signup",
        userId: systemUser.id,
      },
    });
  }

  // Get 3 random beginner templates (difficulty 1-3)
  const templates = await prisma.template.findMany({
    where: {
      isCustom: false,
      difficulty: {
        lte: 3,
      },
    },
    take: 3,
    orderBy: {
      difficulty: "asc",
    },
  });

  if (templates.length === 0) {
    throw new Error(
      "No templates available. Please contact the administrator.",
    );
  }

  // Create participant with initial tests
  const participant = await prisma.$transaction(async (tx) => {
    const newParticipant = await tx.participant.create({
      data: {
        name,
        email: email.toLowerCase(),
        phone,
        groupId: selfSignupGroup!.id,
        user: {
          connect: { id: systemUser!.id },
        },
      },
    });

    // Create initial test actions
    const testActionsData = templates.map((template) => ({
      participantId: newParticipant.id,
      templateId: template.id,
      status: "PENDING" as const,
      actionType: "ON_DEMAND" as const,
      medium: template.medium,
    }));

    if (testActionsData.length > 0) {
      await tx.testAction.createMany({
        data: testActionsData,
      });
    }

    return newParticipant;
  });

  console.log("✅ Self-signup successful:", participant.email);

  return {
    success: true,
    message: "Successfully signed up! You'll receive phishing tests soon.",
    participantId: participant.id,
  };
}

/**
 * Refer a friend to receive phishing awareness training
 */
export async function referFriend(formData: FormData) {
  const yourName = formData.get("yourName")?.toString().trim();
  const yourEmail = formData.get("yourEmail")?.toString().trim();
  const friendName = formData.get("friendName")?.toString().trim();
  const friendEmail = formData.get("friendEmail")?.toString().trim();
  const friendPhone = formData.get("friendPhone")?.toString().trim() || null;
  const message = formData.get("message")?.toString().trim() || null;

  // Validate input
  if (!yourName) throw new Error("Your name is required");
  if (!yourEmail) throw new Error("Your email is required");
  if (!friendName) throw new Error("Friend's name is required");
  if (!friendEmail) throw new Error("Friend's email is required");

  // Validate email formats
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(yourEmail)) {
    throw new Error("Your email format is invalid");
  }
  if (!emailRegex.test(friendEmail)) {
    throw new Error("Friend's email format is invalid");
  }

  // Check if friend already exists
  const existing = await prisma.participant.findFirst({
    where: {
      email: friendEmail.toLowerCase(),
    },
  });

  if (existing) {
    throw new Error(
      "Your friend is already signed up for phishing awareness training!",
    );
  }

  // Get or create system user
  let systemUser = await prisma.user.findFirst({
    where: {
      email: "system@phishing-awareness.internal",
    },
  });

  if (!systemUser) {
    systemUser = await prisma.user.create({
      data: {
        id: "system-self-signup",
        name: "Self-Signup System",
        email: "system@phishing-awareness.internal",
        emailVerified: true,
      },
    });
  }

  // Get or create "Friend Referrals" group
  let referralGroup = await prisma.group.findFirst({
    where: {
      name: "Friend Referrals",
      userId: systemUser.id,
    },
  });

  if (!referralGroup) {
    referralGroup = await prisma.group.create({
      data: {
        name: "Friend Referrals",
        userId: systemUser.id,
      },
    });
  }

  // Get 2-3 beginner templates
  const templates = await prisma.template.findMany({
    where: {
      isCustom: false,
      difficulty: {
        lte: 2,
      },
    },
    take: 2,
    orderBy: {
      difficulty: "asc",
    },
  });

  if (templates.length === 0) {
    throw new Error(
      "No templates available. Please contact the administrator.",
    );
  }

  // Create participant for friend
  const participant = await prisma.$transaction(async (tx) => {
    const newParticipant = await tx.participant.create({
      data: {
        name: friendName,
        email: friendEmail.toLowerCase(),
        phone: friendPhone,
        groupId: referralGroup!.id,
        user: {
          connect: { id: systemUser!.id },
        },
      },
    });

    // Create initial test actions
    const testActionsData = templates.map((template) => ({
      participantId: newParticipant.id,
      templateId: template.id,
      status: "PENDING" as const,
      actionType: "ON_DEMAND" as const,
      medium: template.medium,
    }));

    if (testActionsData.length > 0) {
      await tx.testAction.createMany({
        data: testActionsData,
      });
    }

    return newParticipant;
  });

  console.log("✅ Friend referral successful:", {
    referrer: yourEmail,
    friend: friendEmail,
  });

  // TODO: Send notification email to friend
  // TODO: Send thank you email to referrer

  return {
    success: true,
    message: `${friendName} has been signed up! They'll receive phishing tests soon.`,
    participantId: participant.id,
  };
}

/**
 * Get public statistics for the awareness page
 */
export async function getPublicStats() {
  try {
    // Get total participants from self-signup and referrals
    const totalParticipants = await prisma.participant.count({
      where: {
        group: {
          name: {
            in: ["Self-Signup", "Friend Referrals"],
          },
        },
      },
    });

    // Get total tests sent
    const totalTests = await prisma.testAction.count({
      where: {
        participant: {
          group: {
            name: {
              in: ["Self-Signup", "Friend Referrals"],
            },
          },
        },
        status: {
          in: ["SENT", "DELIVERED", "COMPLETED"],
        },
      },
    });

    // Get click rate
    const clickedTests = await prisma.testAction.count({
      where: {
        participant: {
          group: {
            name: {
              in: ["Self-Signup", "Friend Referrals"],
            },
          },
        },
        status: "COMPLETED",
      },
    });

    const clickRate =
      totalTests > 0 ? Math.round((clickedTests / totalTests) * 100) : 0;

    return {
      totalParticipants,
      totalTests,
      clickRate,
    };
  } catch (error) {
    console.error("Error getting public stats:", error);
    return {
      totalParticipants: 0,
      totalTests: 0,
      clickRate: 0,
    };
  }
}
