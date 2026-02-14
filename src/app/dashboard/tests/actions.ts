"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendPhishingTestEmail } from "@/lib/resend";

// ================================
// TESTS LIST ACTIONS
// ================================

export async function getTests() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Fetch all test actions for user's participants
  const tests = await prisma.testAction.findMany({
    where: {
      participant: {
        userId: session.user.id,
      },
    },
    include: {
      participant: {
        select: {
          id: true,
          name: true,
          email: true,
          group: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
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
    orderBy: {
      createdAt: "desc",
    },
  });

  // 3️⃣ Format response
  return tests.map((test) => {
    // Parse template content (it's JSON)
    const content = test.template.content as any;
    const label = content?.subject || content?.title || "Untitled Template";

    return {
      id: test.id,
      status: test.status,
      participantId: test.participant.id,
      participantName: test.participant.name,
      participantEmail: test.participant.email,
      groupId: test.participant.group?.id || null, // Handle null group
      groupName: test.participant.group?.name || "No Group", // Handle null group
      templateId: test.template.id,
      templateLabel: label,
      templateMedium: test.template.medium,
      brandId: test.template.brand?.id || null,
      brandName: test.template.brand?.name || null,
      brandCategory: test.template.brand?.category || null,
      sentAt: test.sentAt,
      openedAt: test.openedAt,
      scheduledFor: null, // Not in schema
      createdAt: test.createdAt,
    };
  });
}

export async function getTestStats() {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Get all test actions for the user
  const allTests = await prisma.testAction.findMany({
    where: {
      participant: {
        userId: session.user.id,
      },
    },
    include: {
      events: true,
    },
  });

  // 3️⃣ Count by status
  const statusCounts = {
    PENDING: 0,
    SENT: 0,
    DELIVERED: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };

  allTests.forEach((test) => {
    statusCounts[test.status as keyof typeof statusCounts]++;
  });

  // 4️⃣ Count events
  const openedTests = new Set(
    allTests
      .filter((t) => t.events.some((e) => e.type === "OPENED"))
      .map((t) => t.id),
  ).size;

  const clickedTests = new Set(
    allTests
      .filter((t) => t.events.some((e) => e.type === "CLICKED"))
      .map((t) => t.id),
  ).size;

  // 5️⃣ Calculate passed/failed
  // Passed = SENT but no CLICKED events
  // Failed = Has CLICKED events
  const passedTests = allTests.filter(
    (t) => t.status === "SENT" && !t.events.some((e) => e.type === "CLICKED"),
  ).length;

  const failedTests = clickedTests;

  // 6️⃣ Recent activity (last 7 days)
  const recentTests = allTests.filter((t) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return t.createdAt >= sevenDaysAgo;
  }).length;

  return {
    totalTests: allTests.length,
    pendingTests: statusCounts.PENDING,
    sentTests: statusCounts.SENT,
    openedTests,
    clickedTests,
    passedTests,
    failedTests,
    recentTests,
  };
}

// ================================
// CREATE TEST ACTIONS
// ================================

// export async function createTest(formData: FormData) {
//   // 1️⃣ Authenticate
//   const session = await auth.api.getSession({
//     headers: await headers(),
//   });

//   if (!session) {
//     throw new Error("Unauthorized");
//   }

//   // 2️⃣ Extract + validate input
//   const assignmentType = formData.get("assignmentType")?.toString(); // "participant" or "group"
//   const participantId = formData.get("participantId")?.toString();
//   const groupId = formData.get("groupId")?.toString();
//   const brandId = formData.get("brandId")?.toString();
//   const medium = formData.get("medium")?.toString();
//   const actionType = formData.get("actionType")?.toString() || "ON_DEMAND";

//   if (!assignmentType) throw new Error("Assignment type is required");
//   if (!brandId) throw new Error("Brand is required");
//   if (!medium) throw new Error("Medium is required");

//   // Validate medium (based on your enum)
//   const validMediums = ["EMAIL", "SMS"];
//   if (!validMediums.includes(medium)) {
//     throw new Error("Invalid medium");
//   }

//   // Validate action type (based on your enum)
//   const validActionTypes = ["SCHEDULED", "ON_DEMAND"];
//   if (!validActionTypes.includes(actionType)) {
//     throw new Error("Invalid action type");
//   }

//   // 3️⃣ Get participants based on assignment type
//   let targetParticipants: string[] = [];

//   if (assignmentType === "participant") {
//     if (!participantId) throw new Error("Participant is required");

//     // Verify participant belongs to user
//     const participant = await prisma.participant.findFirst({
//       where: {
//         id: participantId,
//         userId: session.user.id,
//       },
//     });

//     if (!participant) {
//       throw new Error("Participant not found");
//     }

//     targetParticipants = [participantId];
//   } else if (assignmentType === "group") {
//     if (!groupId) throw new Error("Group is required");

//     // Verify group belongs to user and get all participants
//     const group = await prisma.group.findFirst({
//       where: {
//         id: groupId,
//         userId: session.user.id,
//       },
//       include: {
//         participants: {
//           select: {
//             id: true,
//           },
//         },
//       },
//     });

//     if (!group) {
//       throw new Error("Group not found");
//     }

//     if (group.participants.length === 0) {
//       throw new Error("Group has no participants");
//     }

//     targetParticipants = group.participants.map((p) => p.id);
//   } else {
//     throw new Error("Invalid assignment type");
//   }

//   // 4️⃣ Find template for brand + medium
//   const template = await prisma.template.findFirst({
//     where: {
//       brandId,
//       medium: medium as "EMAIL" | "SMS",
//     },
//   });

//   if (!template) {
//     throw new Error(`No template found for this brand and medium combination`);
//   }

//   // 5️⃣ Create test actions for all target participants
//   await prisma.testAction.createMany({
//     data: targetParticipants.map((participantId) => ({
//       participantId,
//       templateId: template.id,
//       status: "PENDING",
//       actionType: actionType as "SCHEDULED" | "ON_DEMAND",
//       medium: medium as "EMAIL" | "SMS",
//     })),
//   });

//   // 6️⃣ Refresh UI + redirect
//   revalidatePath("/dashboard/tests");
//   redirect("/dashboard/tests");
// }

export async function deleteTest(testId: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Security: verify test belongs to user's participant
  const test = await prisma.testAction.findFirst({
    where: {
      id: testId,
      participant: {
        userId: session.user.id,
      },
    },
  });

  if (!test) {
    throw new Error("Test not found");
  }

  // 3️⃣ Delete test (events will cascade delete)
  await prisma.testAction.delete({
    where: {
      id: testId,
    },
  });

  // 4️⃣ Refresh UI
  revalidatePath("/dashboard/tests");
}

export async function updateTestStatus(testId: string, status: string) {
  // 1️⃣ Authenticate
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // 2️⃣ Validate status (based on your ActionStatus enum)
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

  // 3️⃣ Security: verify test belongs to user's participant
  const test = await prisma.testAction.findFirst({
    where: {
      id: testId,
      participant: {
        userId: session.user.id,
      },
    },
  });

  if (!test) {
    throw new Error("Test not found");
  }

  // 4️⃣ Update status with timestamps
  const updateData: any = {
    status,
  };

  if (status === "SENT" && !test.sentAt) {
    updateData.sentAt = new Date();
  }

  await prisma.testAction.update({
    where: {
      id: testId,
    },
    data: updateData,
  });

  // 5️⃣ Refresh UI
  revalidatePath("/dashboard/tests");
}

// ================================
// HELPER ACTIONS
// ================================

export async function getParticipantsForSelect() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const participants = await prisma.participant.findMany({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      group: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return participants.map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    groupName: p.group?.name || "No Group", // Handle null group
  }));
}

export async function getGroupsForSelect() {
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
      _count: {
        select: {
          participants: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    participantCount: g._count.participants,
  }));
}

// Add these new actions to your existing actions.ts

export async function getBrandsForTests() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  const brands = await prisma.brand.findMany({
    where: {
      OR: [
        { isCustom: false }, // System brands
        { createdById: session.user.id }, // User's custom brands
      ],
    },
    include: {
      _count: {
        select: {
          templates: true,
        },
      },
    },
    orderBy: [{ isCustom: "asc" }, { name: "asc" }],
  });

  return brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    category: brand.category,
    isCustom: brand.isCustom,
    templateCount: brand._count.templates,
  }));
}

export async function getTemplatesByBrandAndMedium(
  brandId: string,
  medium: string,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Validate medium
  const validMediums = ["EMAIL", "SMS"];
  if (!validMediums.includes(medium)) {
    throw new Error("Invalid medium");
  }

  const templates = await prisma.template.findMany({
    where: {
      brandId,
      medium: medium as "EMAIL" | "SMS",
      // Only return templates that have email configuration (for EMAIL medium)
      ...(medium === "EMAIL" && {
        emailTemplate: {
          isNot: null,
        },
      }),
    },
    include: {
      brand: {
        select: {
          name: true,
          category: true,
        },
      },
      emailTemplate: true,
    },
    orderBy: {
      difficulty: "asc",
    },
  });

  return templates.map((template) => ({
    id: template.id,
    label: template.label,
    description: template.description,
    difficulty: template.difficulty,
    medium: template.medium,
    brandName: template.brand.name,
    isCustom: template.isCustom,
    hasEmailTemplate: !!template.emailTemplate,
  }));
}

// Add this new action
export async function sendTestEmail(testActionId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  // Get the test action with all necessary data
  const testAction = await prisma.testAction.findFirst({
    where: {
      id: testActionId,
      participant: {
        userId: session.user.id,
      },
    },
    include: {
      participant: true,
      template: {
        include: {
          brand: true,
        },
      },
    },
  });

  if (!testAction) {
    throw new Error("Test action not found");
  }

  if (testAction.status !== "PENDING") {
    throw new Error("Test has already been sent");
  }

  // Extract template content
  const content = testAction.template.content as any;

  // Build tracking URL (adjust based on your domain)
  const trackingUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    // Send the email
    await sendPhishingTestEmail({
      recipientEmail: testAction.participant.email,
      recipientName: testAction.participant.name,
      subject: content.subject || "Important Security Notice",
      htmlBody: content.html || content.body || "",
      testId: testAction.id,
      trackingUrl,
      brandName: testAction.template.brand?.name,
    });

    // Update test action status to SENT
    await prisma.testAction.update({
      where: { id: testActionId },
      data: {
        status: "SENT",
        sentAt: new Date(),
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending test email:", error);

    // Update status to failed or keep as pending
    await prisma.testAction.update({
      where: { id: testActionId },
      data: {
        status: "CANCELLED",
      },
    });

    throw new Error("Failed to send test email");
  }
}

// Update the createTest action to send emails immediately for ON_DEMAND
export async function createTest(formData: FormData) {
  try {
    // 1️⃣ Authenticate
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      throw new Error("Unauthorized");
    }

    // 2️⃣ Extract + validate input
    const assignmentType = formData.get("assignmentType")?.toString();
    const participantId = formData.get("participantId")?.toString();
    const groupId = formData.get("groupId")?.toString();
    const templateId = formData.get("templateId")?.toString();
    const actionType = formData.get("actionType")?.toString() || "ON_DEMAND";

    if (!assignmentType) throw new Error("Assignment type is required");
    if (!templateId) throw new Error("Template is required");

    // Validate action type
    const validActionTypes = ["SCHEDULED", "ON_DEMAND"];
    if (!validActionTypes.includes(actionType)) {
      throw new Error("Invalid action type");
    }

    // 3️⃣ Get participants based on assignment type
    let targetParticipants: string[] = [];

    if (assignmentType === "participant") {
      if (!participantId) throw new Error("Participant is required");

      const participant = await prisma.participant.findFirst({
        where: {
          id: participantId,
          userId: session.user.id,
        },
      });

      if (!participant) {
        throw new Error("Participant not found");
      }

      targetParticipants = [participantId];
    } else if (assignmentType === "group") {
      if (!groupId) throw new Error("Group is required");

      const group = await prisma.group.findFirst({
        where: {
          id: groupId,
          userId: session.user.id,
        },
        include: {
          participants: {
            select: {
              id: true,
            },
          },
        },
      });

      if (!group) {
        throw new Error("Group not found");
      }

      if (group.participants.length === 0) {
        throw new Error("Group has no participants");
      }

      targetParticipants = group.participants.map((p) => p.id);
    } else {
      throw new Error("Invalid assignment type");
    }

    // 4️⃣ Verify template exists and has email template
    const template = await prisma.template.findUnique({
      where: {
        id: templateId,
      },
      include: {
        brand: true,
        emailTemplate: true,
      },
    });

    if (!template) {
      throw new Error("Template not found");
    }

    if (template.medium === "EMAIL" && !template.emailTemplate) {
      throw new Error("Template does not have an email configuration");
    }

    // 5️⃣ Create test actions for all target participants
    const createdTests = await Promise.all(
      targetParticipants.map(async (participantId) => {
        return await prisma.testAction.create({
          data: {
            participantId,
            templateId: template.id,
            status: "PENDING",
            actionType: actionType as "SCHEDULED" | "ON_DEMAND",
            medium: template.medium,
          },
          include: {
            participant: true,
            template: {
              include: {
                brand: true,
                emailTemplate: true,
              },
            },
          },
        });
      }),
    );

    // 6️⃣ If ON_DEMAND, send emails immediately
    if (actionType === "ON_DEMAND" && template.medium === "EMAIL") {
      const trackingUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      // Send all emails in parallel
      await Promise.all(
        createdTests.map(async (testAction) => {
          try {
            const emailTemplate = testAction.template.emailTemplate;

            if (!emailTemplate) {
              throw new Error("Email template not found");
            }

            await sendPhishingTestEmail({
              recipientEmail: testAction.participant.email,
              recipientName: testAction.participant.name,
              subject: emailTemplate.subject,
              htmlBody: emailTemplate.htmlBody,
              altBody: emailTemplate.altBody,
              fromName: emailTemplate.fromName,
              fromEmail: emailTemplate.fromEmail,
              replyTo: emailTemplate.replyTo,
              preheader: emailTemplate.preheader,
              includeTracking: emailTemplate.includeTracking,
              testId: testAction.id,
              trackingUrl,
              brandName: testAction.template.brand?.name,
            });

            // Update status to SENT
            await prisma.testAction.update({
              where: { id: testAction.id },
              data: {
                status: "SENT",
                sentAt: new Date(),
              },
            });
          } catch (error) {
            console.error(
              `Failed to send email for test ${testAction.id}:`,
              error,
            );

            // Mark as cancelled if email fails
            await prisma.testAction.update({
              where: { id: testAction.id },
              data: {
                status: "CANCELLED",
              },
            });
          }
        }),
      );
    }
  } catch (error) {
    // Log the error but don't catch redirect errors
    console.error("Error in createTest:", error);
    throw error;
  }

  // 7️⃣ Refresh UI + redirect (outside try-catch so redirect error isn't caught)
  revalidatePath("/dashboard/tests");
  redirect("/dashboard/tests");
}
