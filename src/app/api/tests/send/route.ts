import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendPhishingTestEmail } from "@/lib/resend";

/**
 * Manually send a test immediately (for ON_DEMAND tests)
 * POST /api/tests/send
 * Body: { testId: string }
 */
export async function POST(request: NextRequest) {
  try {
    const { testId } = await request.json();

    if (!testId) {
      return NextResponse.json(
        { error: "testId is required" },
        { status: 400 },
      );
    }

    // Fetch the test with related data
    const test = await prisma.testAction.findUnique({
      where: { id: testId },
      include: {
        participant: true,
        template: {
          include: {
            brand: true,
          },
        },
      },
    });

    if (!test) {
      return NextResponse.json({ error: "Test not found" }, { status: 404 });
    }

    // Only send if status is PENDING
    if (test.status !== "PENDING") {
      return NextResponse.json(
        { error: "Test has already been sent or is not in a sendable state" },
        { status: 400 },
      );
    }

    // Only handle EMAIL medium for now
    if (test.medium !== "EMAIL") {
      return NextResponse.json(
        { error: "Only EMAIL tests are supported at this time" },
        { status: 400 },
      );
    }

    // Send the email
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

    // Update test status
    await prisma.testAction.update({
      where: { id: testId },
      data: {
        status: "SENT",
        sentAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Test sent successfully",
      testId,
    });
  } catch (error) {
    console.error("Error sending test:", error);
    return NextResponse.json(
      {
        error: "Failed to send test",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
