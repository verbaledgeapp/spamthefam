import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * Handle credential submission from landing pages
 * POST /api/track/credential-submit
 *
 * This endpoint:
 * 1. Records THAT credentials were entered (not WHAT they were)
 * 2. Tracks custom field interactions (checkboxes, etc.)
 * 3. Creates a SUBMITTED test event
 * 4. Returns redirect URL to phishing warning
 *
 * PRIVACY: We only track boolean flags (did they enter data?), never the actual data
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      testActionId,
      landingPageId,
      fieldsEntered, // Object with boolean flags for main fields
      customData, // Object with custom field interactions
      fieldsFilled, // Count of main fields filled
      totalFields, // Total number of main fields
      timeOnPage, // Seconds spent on page
    } = body;

    console.log("📝 Credential submission tracked:", {
      testActionId,
      landingPageId,
      fieldsEntered: Object.keys(fieldsEntered || {}).filter(
        (key) => fieldsEntered[key],
      ),
      customFieldsTracked: customData ? Object.keys(customData).length : 0,
      fieldsFilled,
      timeOnPage: timeOnPage ? `${timeOnPage}s` : "unknown",
    });

    if (!testActionId || !landingPageId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Verify test action exists
    const testAction = await prisma.testAction.findUnique({
      where: { id: testActionId },
      include: {
        template: {
          include: {
            brand: true,
          },
        },
      },
    });

    if (!testAction) {
      return NextResponse.json(
        { error: "Test action not found" },
        { status: 404 },
      );
    }

    // Get client IP and user agent (for analytics, not tracking individuals)
    const ipAddress =
      request.ip || request.headers.get("x-forwarded-for") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Record submission in a transaction
    await prisma.$transaction(async (tx) => {
      // Create credential submission record
      // IMPORTANT: We only store THAT fields were filled, never WHAT was entered
      await tx.credentialSubmission.create({
        data: {
          testActionId,
          landingPageId,
          // Main field flags (boolean only)
          usernameEntered: fieldsEntered?.username || false,
          passwordEntered: fieldsEntered?.password || false,
          emailEntered: fieldsEntered?.email || false,
          phoneEntered: fieldsEntered?.phone || false,
          // Custom field interactions (JSON object with boolean/metadata)
          customData: customData || {},
          // Metrics
          fieldsFilled: fieldsFilled || 0,
          totalFields: totalFields || 2,
          timeOnPage,
          // Non-sensitive metadata
          ipAddress,
          userAgent,
        },
      });

      // Find the form submission test point
      const testPoint = await tx.testPoint.findFirst({
        where: {
          templateId: testAction.templateId,
          type: "FORM_SUBMIT",
        },
      });

      // Calculate score penalty based on what was entered
      // Heavier penalty for submitting both username AND password
      let scoreDelta = testPoint?.scoreValue || -20;
      if (fieldsEntered?.username && fieldsEntered?.password) {
        scoreDelta = Math.min(scoreDelta, -25); // Extra penalty for both fields
      }

      // Create test event for the submission
      await tx.testEvent.create({
        data: {
          testActionId,
          testPointId: testPoint?.id || null,
          type: "SUBMITTED",
          value: `${fieldsFilled || 0}/${totalFields || 2} fields entered`, // Just the count
          scoreDelta,
        },
      });
    });

    console.log("✅ Submission recorded (no sensitive data stored)");

    // Return redirect URL to phishing warning
    const redirectUrl = new URL("/phishing-warning", request.url);
    redirectUrl.searchParams.set(
      "brand",
      testAction.template.brand?.name || "Unknown",
    );
    redirectUrl.searchParams.set("test", testActionId);
    redirectUrl.searchParams.set("severity", "high"); // High severity for credential submission

    return NextResponse.json({
      success: true,
      redirectUrl: redirectUrl.pathname + redirectUrl.search,
    });
  } catch (error) {
    console.error("❌ Error recording credential submission:", error);

    // Return generic redirect even on error - don't break user flow
    return NextResponse.json({
      success: false,
      redirectUrl: "/phishing-warning?severity=high",
    });
  }
}
