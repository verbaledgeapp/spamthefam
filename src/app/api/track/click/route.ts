import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * Track when a participant clicks a link in a phishing test
 * GET /api/track/click?testId=xxx&eventId=xxx&target=xxx
 *
 * This endpoint:
 * 1. Records the click event
 * 2. Updates the test action status
 * 3. If template has a landing page, redirects there
 * 4. Otherwise redirects to phishing warning
 */
export async function GET(request: NextRequest) {
  try {
    // Get query parameters from URL
    const searchParams = request.nextUrl.searchParams;
    const testId = searchParams.get("testId");
    const eventId = searchParams.get("eventId");
    const target = searchParams.get("target");

    console.log("🔗 Click tracked:", { testId, eventId, target });

    if (!testId) {
      console.error("❌ Missing testId in click tracking");
      return NextResponse.redirect(new URL("/phishing-awareness", request.url));
    }

    // Fetch the test action with related data including landing pages
    const testAction = await prisma.testAction.findUnique({
      where: { id: testId },
      include: {
        participant: true,
        template: {
          include: {
            brand: true,
            trackableLinks: {
              include: {
                landingPage: true,
              },
            },
          },
        },
      },
    });

    if (!testAction) {
      console.error("❌ Test action not found:", testId);
      return NextResponse.redirect(new URL("/phishing-awareness", request.url));
    }

    console.log("✅ Test action found:", {
      id: testAction.id,
      status: testAction.status,
      participant: testAction.participant.email,
      templateLinks: testAction.template.trackableLinks.length,
    });

    // Find trackable link - prefer one with landing page
    let trackableLink = testAction.template.trackableLinks.find(
      (link) => link.landingPageId !== null,
    );

    // If no link with landing page, use first link
    if (!trackableLink) {
      trackableLink = testAction.template.trackableLinks[0];
    }

    console.log("🔗 Trackable link:", {
      hasLink: !!trackableLink,
      hasLandingPage: !!trackableLink?.landingPageId,
      landingPageId: trackableLink?.landingPageId,
    });

    // Record the click in a transaction
    await prisma.$transaction(async (tx) => {
      // Update test action status if not already completed
      if (["SENT", "DELIVERED", "PENDING"].includes(testAction.status)) {
        await tx.testAction.update({
          where: { id: testId },
          data: {
            status: "COMPLETED",
            openedAt: testAction.openedAt || new Date(),
          },
        });
        console.log("✅ Test action status updated to COMPLETED");
      }

      // Find the appropriate test point for the link
      const testPoint = await tx.testPoint.findFirst({
        where: {
          templateId: testAction.templateId,
          type: "LINK",
        },
        orderBy: {
          order: "asc",
        },
      });

      // Create a test event to record the click
      await tx.testEvent.create({
        data: {
          testActionId: testAction.id,
          testPointId: testPoint?.id || null,
          type: "CLICKED",
          value: target || eventId || "link-clicked",
          scoreDelta: testPoint?.scoreValue || -10,
        },
      });
      console.log("✅ Click event recorded");
    });

    // Determine redirect URL based on landing page
    let redirectUrl: URL;

    if (trackableLink?.landingPage && trackableLink.landingPage.isActive) {
      // Redirect to landing page for credential harvesting
      redirectUrl = new URL(
        `/landing/${trackableLink.landingPage.id}`,
        request.url,
      );
      redirectUrl.searchParams.set("testId", testAction.id);
      redirectUrl.searchParams.set("pageId", trackableLink.landingPage.id);
      console.log("🎭 Redirecting to landing page:", redirectUrl.pathname);
    } else {
      // No landing page, go directly to phishing warning
      redirectUrl = new URL("/phishing-warning", request.url);
      redirectUrl.searchParams.set(
        "brand",
        testAction.template.brand?.name || "Unknown",
      );
      redirectUrl.searchParams.set("test", testAction.id);
      console.log("⚠️ Redirecting to warning page (no landing page)");
    }

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("❌ Error tracking click:", error);

    // Don't reveal errors to the user - redirect to generic page
    return NextResponse.redirect(new URL("/phishing-awareness", request.url));
  }
}
