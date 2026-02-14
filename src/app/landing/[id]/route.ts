import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * Render a landing page for phishing simulation
 * GET /landing/[id]?testId=xxx&pageId=xxx
 *
 * This displays the fake brand login page with custom fields
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const testId = searchParams.get("testId");

    console.log("🎭 Landing page requested:", { id, testId });

    // Fetch the landing page
    const landingPage = await prisma.landingPage.findUnique({
      where: { id },
      include: {
        brand: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!landingPage || !landingPage.isActive) {
      console.log("❌ Landing page not found or inactive");
      return NextResponse.redirect(new URL("/phishing-awareness", request.url));
    }

    console.log("✅ Rendering landing page:", landingPage.name);

    // Inject the testId and pageId into the HTML
    let html = landingPage.htmlContent;

    // Replace placeholders
    html = html.replace(/\{\{TEST_ID\}\}/g, testId || "");
    html = html.replace(/\{\{PAGE_ID\}\}/g, id);
    html = html.replace(/\{\{BRAND_NAME\}\}/g, landingPage.brand?.name || "");

    // Inject custom fields configuration
    const customFields = landingPage.customFields || [];
    html = html.replace(/\{\{CUSTOM_FIELDS\}\}/g, JSON.stringify(customFields));

    // Add custom CSS if provided
    if (landingPage.cssContent) {
      html = html.replace(
        "</head>",
        `<style>${landingPage.cssContent}</style></head>`,
      );
    }

    // Return HTML response with appropriate headers
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Frame-Options": "DENY", // Prevent embedding
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("❌ Error rendering landing page:", error);
    return NextResponse.redirect(new URL("/phishing-awareness", request.url));
  }
}
