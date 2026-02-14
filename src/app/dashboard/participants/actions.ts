"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// ================================
// GROUP ACTIONS
// ================================

export async function getGroups() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Fetch groups with participant count
  const groups = await prisma.group.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      _count: {
        select: {
          participants: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 3️⃣ Format response
  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    memberCount: group._count.participants,
  }));
}

export async function createGroup(name: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Validate input
  if (!name || !name.trim()) {
    throw new Error("Group name is required");
  }

  // 3️⃣ Create group
  const group = await prisma.group.create({
    data: {
      name: name.trim(),
      userId: session.user.id,
    },
  });

  // 4️⃣ Return the created group
  return {
    id: group.id,
    name: group.name,
    memberCount: 0,
  };
}

// ================================
// BRAND ACTIONS
// ================================

export async function getBrands() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Fetch brands (both system and user's custom brands)
  const brands = await prisma.brand.findMany({
    where: {
      OR: [
        { isCustom: false }, // System brands available to all
        { createdById: session.user.id }, // User's custom brands
      ],
    },
    include: {
      templates: {
        select: {
          id: true,
          medium: true,
        },
      },
    },
    orderBy: [
      { isCustom: "asc" }, // System brands first
      { poplarityLevel: "desc" }, // Then by popularity
      { name: "asc" }, // Then alphabetically
    ],
  });

  // 3️⃣ Format response
  return brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    description: brand.description,
    category: brand.category,
    isCustom: brand.isCustom,
    // Available mediums based on templates
    availableMediums: [...new Set(brand.templates.map((t) => t.medium))],
    templateCount: brand.templates.length,
  }));
}

export async function createBrand(
  name: string,
  description: string | null,
  category: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Validate input
  if (!name || !name.trim()) {
    throw new Error("Brand name is required");
  }

  // 3️⃣ Create brand
  const brand = await prisma.brand.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      category: category?.trim() || "Custom",
      isCustom: true,
      createdById: session.user.id,
    },
  });

  // 4️⃣ Return the created brand
  return {
    id: brand.id,
    name: brand.name,
    description: brand.description,
    category: brand.category,
    isCustom: brand.isCustom,
    availableMediums: [],
    templateCount: 0,
  };
}

// ================================
// TEMPLATE ACTIONS
// ================================

export async function getTemplates(brandId?: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Build query
  const where: any = {
    OR: [
      { isCustom: false }, // System templates
      { createdById: session.user.id }, // User's custom templates
    ],
  };

  if (brandId) {
    where.brandId = brandId;
  }

  // 3️⃣ Fetch templates
  const templates = await prisma.template.findMany({
    where,
    include: {
      brand: {
        select: {
          id: true,
          name: true,
          category: true,
        },
      },
    },
    orderBy: [
      { isCustom: "asc" },
      { difficulty: "asc" },
      { createdAt: "desc" },
    ],
  });

  // 4️⃣ Format response
  return templates.map((template) => ({
    id: template.id,
    description: template.description,
    medium: template.medium,
    brandId: template.brandId,
    brandName: template.brand?.name,
    brandCategory: template.brand?.category,
    difficulty: template.difficulty,
    isCustom: template.isCustom,
  }));
}

export async function createTemplate(formData: FormData) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Extract + validate input
  const brandId = formData.get("brandId")?.toString().trim() || null;
  const description = formData.get("description")?.toString().trim() || null;
  const medium = formData.get("medium")?.toString() as any;
  const content = formData.get("content")?.toString().trim() || "{}";

  if (!medium) throw new Error("Medium is required");

  // Validate medium
  const validMediums = ["EMAIL", "SMS"];
  if (!validMediums.includes(medium)) {
    throw new Error("Invalid medium");
  }

  // 3️⃣ Create template
  const template = await prisma.template.create({
    data: {
      brandId,
      description,
      medium,
      content: JSON.parse(content),
      isCustom: true,
      createdById: session.user.id,
    },
    include: {
      brand: {
        select: {
          id: true,
          name: true,
          category: true,
        },
      },
    },
  });

  // 4️⃣ Return the created template
  return {
    id: template.id,
    description: template.description,
    medium: template.medium,
    brandId: template.brandId,
    brandName: template.brand?.name,
    brandCategory: template.brand?.category,
    difficulty: template.difficulty,
    isCustom: template.isCustom,
  };
}

// ================================
// PARTICIPANT ACTIONS
// ================================

export async function createParticipant(formData: FormData) {
  console.log("🚀 createParticipant called");

  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  console.log("✅ User authenticated:", session.user.id);

  // 2️⃣ Extract + validate input
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim() || null;
  const groupId = formData.get("groupId")?.toString() || null;
  const brandIdsJson = formData.get("brandIds")?.toString();

  console.log("📝 Form data:", { name, email, phone, groupId, brandIdsJson });

  if (!name) throw new Error("Name is required");
  if (!email) throw new Error("Email is required");

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Invalid email format");
  }

  // Parse brand IDs from JSON string
  let brandIds: string[] = [];
  if (brandIdsJson) {
    try {
      brandIds = JSON.parse(brandIdsJson);
      if (!Array.isArray(brandIds)) {
        throw new Error("Brand IDs must be an array");
      }
    } catch (error) {
      throw new Error("Invalid brand IDs format");
    }
  }

  if (brandIds.length === 0) {
    throw new Error("At least one brand is required");
  }

  console.log("🏷️ Selected brands:", brandIds);

  // 3️⃣ Security: verify group belongs to user (if provided)
  if (groupId) {
    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        userId: session.user.id,
      },
    });

    if (!group) {
      throw new Error("Invalid group - group not found or access denied");
    }
  }

  // 4️⃣ Check for duplicate email within user's participants
  const existingParticipant = await prisma.participant.findFirst({
    where: {
      email: email.toLowerCase(),
      userId: session.user.id,
    },
  });

  if (existingParticipant) {
    throw new Error(
      "A participant with this email already exists in your account",
    );
  }

  // 5️⃣ Verify all brands exist and are accessible to the user
  const brands = await prisma.brand.findMany({
    where: {
      AND: [
        { id: { in: brandIds } },
        {
          OR: [
            { isCustom: false }, // System brands
            { createdById: session.user.id }, // User's custom brands
          ],
        },
      ],
    },
  });

  if (brands.length !== brandIds.length) {
    throw new Error("One or more selected brands are invalid or inaccessible");
  }

  // 6️⃣ Get templates for the selected brands
  // For each brand, get at least one template (preferably the easiest one)
  const templates = await prisma.template.findMany({
    where: {
      brandId: { in: brandIds },
      OR: [{ isCustom: false }, { createdById: session.user.id }],
    },
    orderBy: [
      { difficulty: "asc" }, // Get easiest templates first
    ],
  });

  // Group templates by brand and take one per brand
  const brandToTemplateMap = new Map<string, string>();
  for (const template of templates) {
    if (template.brandId && !brandToTemplateMap.has(template.brandId)) {
      brandToTemplateMap.set(template.brandId, template.id);
    }
  }

  // Check if we found templates for all brands
  if (brandToTemplateMap.size === 0) {
    console.warn(
      "No templates found for selected brands. Participant will be created without test actions.",
    );
  }

  // 7️⃣ Create participant with test actions in a transaction
  try {
    const participant = await prisma.$transaction(async (tx) => {
      // Create the participant
      const newParticipant = await tx.participant.create({
        data: {
          name,
          email: email.toLowerCase(),
          phone,
          user: {
            connect: { id: session.user.id },
          },
          ...(groupId && {
            group: {
              connect: { id: groupId },
            },
          }),
        },
      });

      // Create test actions for each brand (using their templates)
      if (brandToTemplateMap.size > 0) {
        const testActionsData = Array.from(brandToTemplateMap.values()).map(
          (templateId) => {
            const template = templates.find((t) => t.id === templateId);
            if (!template) {
              throw new Error(`Template ${templateId} not found`);
            }
            return {
              participantId: newParticipant.id,
              templateId,
              status: "PENDING" as const,
              actionType: "ON_DEMAND" as const,
              medium: template.medium,
            };
          },
        );

        await tx.testAction.createMany({
          data: testActionsData,
        });
      }

      return newParticipant;
    });

    // 8️⃣ Revalidate and return
    revalidatePath("/dashboard/participants");

    console.log("✅ Participant created successfully:", participant.id);

    return participant;
  } catch (error) {
    console.error("Error creating participant:", error);
    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to create participant. Please try again.",
    );
  }
}

export async function updateParticipant(
  participantId: string,
  formData: FormData,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Extract + validate input
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim() || null;
  const groupIdRaw = formData.get("groupId")?.toString() || "";

  // Convert empty string OR string "null" to actual null
  const groupId =
    groupIdRaw === "" || groupIdRaw === "null" ? null : groupIdRaw;

  if (!name) throw new Error("Name is required");
  if (!email) throw new Error("Email is required");

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Invalid email format");
  }

  // 3️⃣ Security: verify participant belongs to user
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 4️⃣ Security: verify group belongs to user (if provided)
  if (groupId) {
    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        userId: session.user.id,
      },
    });

    if (!group) {
      throw new Error("Invalid group - group not found or access denied");
    }
  }

  // 5️⃣ Check for duplicate email (excluding current participant)
  const existingParticipant = await prisma.participant.findFirst({
    where: {
      email: email.toLowerCase(),
      userId: session.user.id,
      id: { not: participantId },
    },
  });

  if (existingParticipant) {
    throw new Error(
      "A participant with this email already exists in your account",
    );
  }

  // 6️⃣ Update participant
  await prisma.participant.update({
    where: {
      id: participantId,
    },
    data: {
      name,
      email: email.toLowerCase(),
      phone,
      groupId,
    },
  });

  // 7️⃣ Refresh UI + redirect
  revalidatePath("/dashboard/participants");
  revalidatePath(`/dashboard/participants/${participantId}`);
  redirect("/dashboard/participants");
}
export async function deleteParticipant(participantId: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Security: verify participant belongs to user
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 3️⃣ Delete participant (cascade will delete related test actions)
  await prisma.participant.delete({
    where: {
      id: participantId,
    },
  });

  // 4️⃣ Refresh UI + redirect
  revalidatePath("/dashboard/participants");
  redirect("/dashboard/participants");
}

// ================================
// TEST ACTION MANAGEMENT
// ================================

export async function addTestAction(participantId: string, formData: FormData) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Extract + validate input
  const templateId = formData.get("templateId")?.toString();

  if (!templateId) throw new Error("Template is required");

  // 3️⃣ Security: verify participant belongs to user
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 4️⃣ Verify template exists
  const template = await prisma.template.findUnique({
    where: {
      id: templateId,
    },
  });

  if (!template) {
    throw new Error("Template not found");
  }

  // 5️⃣ Create test action
  await prisma.testAction.create({
    data: {
      participantId,
      templateId,
      status: "PENDING",
      actionType: "ON_DEMAND",
      medium: template.medium,
    },
  });

  // 6️⃣ Refresh UI
  revalidatePath(`/dashboard/participants/${participantId}`);
}

export async function removeTestAction(
  participantId: string,
  testActionId: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Security: verify test action belongs to user's participant
  const testAction = await prisma.testAction.findFirst({
    where: {
      id: testActionId,
      participant: {
        id: participantId,
        userId: session.user.id,
      },
    },
  });

  if (!testAction) {
    throw new Error("Test action not found");
  }

  // 3️⃣ Delete test action
  await prisma.testAction.delete({
    where: {
      id: testActionId,
    },
  });

  // 4️⃣ Refresh UI
  revalidatePath(`/dashboard/participants/${participantId}`);
}

export async function updateTestActionStatus(
  participantId: string,
  testActionId: string,
  status: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Validate status
  const validStatuses = [
    "PENDING",
    "SENT",
    "DELIVERED",
    "COMPLETED",
    "CANCELLED",
  ];
  if (!validStatuses.includes(status)) {
    throw new Error("Invalid status");
  }

  // 3️⃣ Security: verify test action belongs to user's participant
  const testAction = await prisma.testAction.findFirst({
    where: {
      id: testActionId,
      participant: {
        id: participantId,
        userId: session.user.id,
      },
    },
  });

  if (!testAction) {
    throw new Error("Test action not found");
  }

  // 4️⃣ Update status with timestamps
  const updateData: any = {
    status,
  };

  if (status === "SENT" && !testAction.sentAt) {
    updateData.sentAt = new Date();
  }

  if (status === "DELIVERED" && !testAction.openedAt) {
    updateData.openedAt = new Date();
  }

  await prisma.testAction.update({
    where: {
      id: testActionId,
    },
    data: updateData,
  });

  // 5️⃣ Refresh UI
  revalidatePath(`/dashboard/participants/${participantId}`);
}

// ================================
// PARTICIPANTS LIST ACTIONS
// ================================

export async function getParticipants() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Fetch participants with related data
  const participants = await prisma.participant.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      group: {
        select: {
          id: true,
          name: true,
        },
      },
      testActions: {
        select: {
          id: true,
          status: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          testActions: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 3️⃣ Calculate stats for each participant
  return participants.map((participant) => {
    const totalTests = participant._count.testActions;
    const completedTests = participant.testActions.filter(
      (t) => t.status === "COMPLETED",
    ).length;
    const pendingTests = participant.testActions.filter(
      (t) => t.status === "PENDING",
    ).length;
    const sentTests = participant.testActions.filter(
      (t) => t.status === "SENT",
    ).length;

    // Calculate completion rate
    const completionRate =
      totalTests > 0 ? Math.round((completedTests / totalTests) * 100) : null;

    return {
      id: participant.id,
      name: participant.name,
      email: participant.email,
      phone: participant.phone,
      groupId: participant.groupId,
      groupName: participant.group?.name || null,
      totalTests,
      completedTests,
      pendingTests,
      sentTests,
      completionRate,
      createdAt: participant.createdAt,
      updatedAt: participant.updatedAt,
    };
  });
}

export async function getParticipantStats() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Get aggregate stats
  const [totalParticipants, totalTests, recentTests] = await Promise.all([
    // Total participants count
    prisma.participant.count({
      where: {
        userId: session.user.id,
      },
    }),

    // Total tests count
    prisma.testAction.count({
      where: {
        participant: {
          userId: session.user.id,
        },
      },
    }),

    // Recent test activity (last 7 days)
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

  return {
    totalParticipants,
    totalTests,
    recentTests,
    pendingTests: statusCounts.PENDING || 0,
    sentTests: statusCounts.SENT || 0,
    deliveredTests: statusCounts.DELIVERED || 0,
    completedTests: statusCounts.COMPLETED || 0,
    cancelledTests: statusCounts.CANCELLED || 0,
  };
}

export async function getParticipant(id: string) {
  const participant = await prisma.participant.findUnique({
    where: { id },
    include: {
      group: true,
      brands: true, // Changed from 'brand' to 'brands'
      user: true,
      testActions: true,
      stats: true,
    },
  });

  return participant;
}

/**
 * Get detailed information about a specific participant
 */
export async function getParticipantDetail(participantId: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Fetch participant with all related data
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id, // Security: ensure belongs to user
    },
    include: {
      group: {
        select: {
          id: true,
          name: true,
        },
      },
      testActions: {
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
          events: {
            orderBy: {
              occurredAt: "desc",
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 3️⃣ Calculate statistics
  const totalTests = participant.testActions.length;
  const completedTests = participant.testActions.filter(
    (t) => t.status === "COMPLETED",
  ).length;
  const pendingTests = participant.testActions.filter(
    (t) => t.status === "PENDING",
  ).length;
  const sentTests = participant.testActions.filter(
    (t) => t.status === "SENT",
  ).length;
  const deliveredTests = participant.testActions.filter(
    (t) => t.status === "DELIVERED",
  ).length;

  // Calculate click rate (completed / sent or delivered)
  const clickableTests = participant.testActions.filter((t) =>
    ["SENT", "DELIVERED", "COMPLETED"].includes(t.status),
  ).length;
  const clickRate =
    clickableTests > 0
      ? Math.round((completedTests / clickableTests) * 100)
      : 0;

  // Calculate open rate (delivered / sent)
  const sentOrDelivered = participant.testActions.filter((t) =>
    ["SENT", "DELIVERED", "COMPLETED"].includes(t.status),
  ).length;
  const openedCount = participant.testActions.filter(
    (t) => t.openedAt !== null,
  ).length;
  const openRate =
    sentOrDelivered > 0 ? Math.round((openedCount / sentOrDelivered) * 100) : 0;

  // Calculate total score from all events
  const totalScore = participant.testActions.reduce((sum, testAction) => {
    const eventScore = testAction.events.reduce(
      (eventSum, event) => eventSum + (event.scoreDelta || 0),
      0,
    );
    return sum + eventScore;
  }, 0);

  // Find most recent test
  const lastTest = participant.testActions[0]; // Already sorted by createdAt desc
  const lastTestDate = lastTest?.sentAt || lastTest?.createdAt || null;

  // 4️⃣ Format test actions for frontend
  const formattedTests = participant.testActions.map((testAction) => ({
    id: testAction.id,
    status: testAction.status,
    medium: testAction.medium,
    actionType: testAction.actionType,
    brandName: testAction.template.brand?.name || "Unknown",
    brandCategory: testAction.template.brand?.category || "General",
    templateDescription: testAction.template.description || "No description",
    sentAt: testAction.sentAt,
    openedAt: testAction.openedAt,
    createdAt: testAction.createdAt,
    events: testAction.events.map((event) => ({
      id: event.id,
      type: event.type,
      value: event.value,
      scoreDelta: event.scoreDelta,
      occurredAt: event.occurredAt,
    })),
    hasClicked: testAction.events.some((e) => e.type === "CLICKED"),
    hasOpened: testAction.events.some((e) => e.type === "OPENED"),
  }));

  // 5️⃣ Return formatted data
  return {
    id: participant.id,
    name: participant.name,
    email: participant.email,
    phone: participant.phone,
    groupId: participant.groupId,
    groupName: participant.group?.name || null,
    createdAt: participant.createdAt,
    updatedAt: participant.updatedAt,
    stats: {
      totalTests,
      completedTests,
      pendingTests,
      sentTests,
      deliveredTests,
      clickRate,
      openRate,
      totalScore,
      lastTestDate,
    },
    testActions: formattedTests,
  };
}

/**
 * Get available templates for sending a new test to this participant
 */
export async function getAvailableTemplatesForParticipant(
  participantId: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Verify participant belongs to user
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id,
    },
    include: {
      testActions: {
        select: {
          templateId: true,
        },
      },
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 3️⃣ Get all accessible templates
  const templates = await prisma.template.findMany({
    where: {
      OR: [
        { isCustom: false }, // System templates
        { createdById: session.user.id }, // User's custom templates
      ],
    },
    include: {
      brand: {
        select: {
          id: true,
          name: true,
          category: true,
        },
      },
    },
    orderBy: [{ difficulty: "asc" }, { createdAt: "desc" }],
  });

  // 4️⃣ Get template IDs already used by this participant
  const usedTemplateIds = new Set(
    participant.testActions.map((t) => t.templateId),
  );

  // 5️⃣ Format and mark which templates have been used
  return templates.map((template) => ({
    id: template.id,
    description: template.description,
    medium: template.medium,
    difficulty: template.difficulty,
    brandId: template.brandId,
    brandName: template.brand?.name || "Unknown",
    brandCategory: template.brand?.category || "General",
    isCustom: template.isCustom,
    hasBeenUsed: usedTemplateIds.has(template.id),
  }));
}

/**
 * Send a new test to a participant
 */
export async function sendTestToParticipant(
  participantId: string,
  templateId: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Verify participant belongs to user
  const participant = await prisma.participant.findFirst({
    where: {
      id: participantId,
      userId: session.user.id,
    },
  });

  if (!participant) {
    throw new Error("Participant not found");
  }

  // 3️⃣ Verify template exists and is accessible
  const template = await prisma.template.findFirst({
    where: {
      id: templateId,
      OR: [{ isCustom: false }, { createdById: session.user.id }],
    },
  });

  if (!template) {
    throw new Error("Template not found or access denied");
  }

  // 4️⃣ Create test action
  const testAction = await prisma.testAction.create({
    data: {
      participantId,
      templateId,
      status: "PENDING",
      actionType: "ON_DEMAND",
      medium: template.medium,
    },
  });

  // 5️⃣ Revalidate the participant page
  revalidatePath(`/dashboard/participants/${participantId}`);

  return testAction;
}

/**
 * Delete a test action (if it hasn't been sent yet)
 */
export async function deleteTestAction(
  participantId: string,
  testActionId: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Verify test action belongs to user's participant
  const testAction = await prisma.testAction.findFirst({
    where: {
      id: testActionId,
      participantId,
      participant: {
        userId: session.user.id,
      },
    },
  });

  if (!testAction) {
    throw new Error("Test action not found or access denied");
  }

  // 3️⃣ Only allow deletion of pending tests
  if (testAction.status !== "PENDING") {
    throw new Error("Can only delete pending tests");
  }

  // 4️⃣ Delete the test action
  await prisma.testAction.delete({
    where: {
      id: testActionId,
    },
  });

  // 5️⃣ Revalidate the participant page
  revalidatePath(`/dashboard/participants/${participantId}`);
}

/**
 * Manually mark a test as sent (for testing purposes)
 */
export async function markTestAsSent(
  participantId: string,
  testActionId: string,
) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Verify test action belongs to user's participant
  const testAction = await prisma.testAction.findFirst({
    where: {
      id: testActionId,
      participantId,
      participant: {
        userId: session.user.id,
      },
    },
  });

  if (!testAction) {
    throw new Error("Test action not found or access denied");
  }

  // 3️⃣ Update status to SENT
  await prisma.testAction.update({
    where: {
      id: testActionId,
    },
    data: {
      status: "SENT",
      sentAt: new Date(),
    },
  });

  // 4️⃣ Revalidate the participant page
  revalidatePath(`/dashboard/participants/${participantId}`);
}
