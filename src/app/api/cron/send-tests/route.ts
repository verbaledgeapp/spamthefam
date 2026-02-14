import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendPhishingTestEmail } from "@/lib/resend";

/**
 * Cron job endpoint to send scheduled phishing tests
 * This should be called every 5 minutes via Vercel Cron or external service
 *
 * Vercel cron configuration (add to vercel.json):
 * {
 *   "crons": [{
 *     "path": "/api/cron/send-tests",
 *     "schedule": "*\/5 * * * *"
 *   }]
 * }
 */
export async function GET(request: Request) {
  try {
    // Verify the request is from a cron job (Vercel or authorized source)
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

    // Find all test actions that are:
    // 1. Status is PENDING
    // 2. actionType is SCHEDULED
    // 3. createdAt is between now and 5 minutes from now (for scheduled tests)
    // 4. Medium is EMAIL (for now, we'll only handle email)
    const testsToSend = await prisma.testAction.findMany({
      where: {
        status: "PENDING",
        actionType: "SCHEDULED",
        medium: "EMAIL",
        createdAt: {
          lte: fiveMinutesFromNow,
          gte: now,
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

    console.log(`Found ${testsToSend.length} tests to send`);

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Send each test
    for (const test of testsToSend) {
      try {
        // Generate tracking URL (adjust to your domain)
        const trackingUrl =
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

        // Parse template content (it's stored as JSON)
        const templateContent = test.template.content as any;

        await sendPhishingTestEmail({
          recipientEmail: test.participant.email,
          recipientName: test.participant.name,
          subject: templateContent.subject || "Important: Action Required",
          htmlBody: templateContent.body || templateContent.html || "",
          testId: test.id,
          trackingUrl,
          brandName: test.template.brand?.name,
        });

        // Update test status to SENT
        await prisma.testAction.update({
          where: { id: test.id },
          data: {
            status: "SENT",
            sentAt: new Date(),
          },
        });

        results.success++;
        console.log(`✅ Sent test ${test.id} to ${test.participant.email}`);
      } catch (error) {
        results.failed++;
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        results.errors.push(`Test ${test.id}: ${errorMessage}`);
        console.error(`❌ Failed to send test ${test.id}:`, error);

        // Mark test as cancelled
        await prisma.testAction.update({
          where: { id: test.id },
          data: {
            status: "CANCELLED",
          },
        });
      }
    }

    return NextResponse.json({
      message: "Cron job completed",
      processed: testsToSend.length,
      ...results,
    });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
