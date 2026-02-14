import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export interface PhishingEmailData {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  htmlBody: string;
  testId: string;
  trackingUrl: string;
  brandName?: string;
}

/**
 * Send a phishing test email via Resend
 */
export async function sendPhishingTestEmail(data: PhishingEmailData) {
  try {
    const eventId = crypto.randomUUID();

    // Construct tracking pixel
    const trackingPixel = `<img src="${data.trackingUrl}/api/track/open?eventId=${eventId}&testId=${data.testId}" width="1" height="1" style="display:none;" alt="" />`;

    // Replace links with tracked versions
    const trackedHtmlBody =
      data.htmlBody
        .replace(
          /<a\s+([^>]*?)href="([^"]+)"([^>]*?)>/gi,
          (match, before, url, after) => {
            const encodedUrl = encodeURIComponent(url);
            return `<a ${before}href="${data.trackingUrl}/api/track/click?eventId=${eventId}&testId=${data.testId}&target=${encodedUrl}"${after}>`;
          },
        )
        // Add tracking pixel before closing body tag
        .replace(/<\/body>/i, `${trackingPixel}</body>`) +
      // If no body tag, append tracking pixel
      (data.htmlBody.includes("</body>") ? "" : trackingPixel);

    const response = await resend.emails.send({
      from: `${data.brandName || "Security Test"} <onboarding@resend.dev>`,
      to: data.recipientEmail,
      subject: data.subject,
      html: trackedHtmlBody,
      headers: {
        "X-Entity-Ref-ID": data.testId,
      },
      tags: [
        {
          name: "type",
          value: "phishing-test",
        },
        {
          name: "test_id",
          value: data.testId,
        },
        {
          name: "event_id",
          value: eventId,
        },
      ],
    });

    console.log("Email sent successfully via Resend:", response);
    return {
      success: true,
      messageId: response.data?.id,
      eventId,
    };
  } catch (error) {
    console.error("Error sending email via Resend:", error);
    throw error;
  }
}

/**
 * Send a notification email (e.g., test results to parent)
 */
export async function sendNotificationEmail({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}) {
  try {
    const response = await resend.emails.send({
      from: "PhishGuard <notifications@resend.dev>",
      to,
      subject,
      html,
      replyTo,
      tags: [
        {
          name: "type",
          value: "notification",
        },
      ],
    });

    return {
      success: true,
      messageId: response.data?.id,
    };
  } catch (error) {
    console.error("Error sending notification email:", error);
    throw error;
  }
}

/**
 * Verify Resend configuration
 */
export async function verifyResendConfig() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("Resend API key not configured");
  }

  try {
    const response = await resend.apiKeys.list();
    return {
      success: true,
      configured: true,
    };
  } catch (error) {
    console.error("Resend configuration error:", error);
    return {
      success: false,
      error,
    };
  }
}

// import { Resend } from "resend";

// const resend = new Resend(process.env.RESEND_API_KEY);

// export interface PhishingEmailData {
//   recipientEmail: string;
//   recipientName: string;
//   subject: string;
//   htmlBody: string;
//   testId: string;
//   trackingUrl: string;
//   brandName?: string;
// }

// /**
//  * Send a phishing test email via Resend
//  */
// export async function sendPhishingTestEmail(data: PhishingEmailData) {
//   try {
//     // Construct the tracking pixel and links
//     const trackingPixel = `<img src="${data.trackingUrl}/api/track/open/${data.testId}" width="1" height="1" style="display:none" alt="" />`;

//     // Replace any links in the email with tracked links
//     const trackedHtmlBody = data.htmlBody
//       .replace(
//         /<a\s+href="([^"]+)"/gi,
//         `<a href="${data.trackingUrl}/api/track/click/${data.testId}?redirect=$1"`,
//       )
//       // Add tracking pixel at the end of body
//       .replace("</body>", `${trackingPixel}</body>`);

//     // const response = await resend.emails.send({
//     //   from: `${data.brandName || "Security Test"} <onboarding@resend.dev>`, // Use resend.dev domain for testing
//     //   to: data.recipientEmail,
//     //   subject: data.subject,
//     //   html: trackedHtmlBody,
//     //   // Add custom headers for tracking
//     //   headers: {
//     //     "X-Entity-Ref-ID": data.testId,
//     //   },
//     //   // Add tags for better organization in Resend dashboard
//     //   tags: [
//     //     {
//     //       name: "type",
//     //       value: "phishing-test",
//     //     },
//     //     {
//     //       name: "test_id",
//     //       value: data.testId,
//     //     },
//     //   ],
//     // });

//     const eventId = crypto.randomUUID();

//     const response = await resend.emails.send({
//       from: `${data.brandName || "Security Test"} <onboarding@resend.dev>`,
//       to: data.recipientEmail,
//       subject: data.subject,
//       html: `
// <!DOCTYPE html>
// <html lang="en">
// <head>
//   <meta charset="UTF-8" />
//   <title>Builder Identity</title>
// </head>
// <body style="margin:0; padding:0; background-color:#f4f4f5;">
//   <table width="100%" cellpadding="0" cellspacing="0">
//     <tr>
//       <td align="center" style="padding:20px 0;">
//         <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; font-family:Arial, Helvetica, sans-serif;">

//           <tr>
//             <td>
//               <img
//                 src="https://1000logos.net/wp-content/uploads/2016/10/Amazon-logo-meaning.jpg"
//                 alt="Builder mindset"
//                 width="600"
//                 style="display:block; width:100%; height:auto;"
//               />
//             </td>
//           </tr>

//           <tr>
//             <td style="padding:28px 32px 12px;">
//               <h1 style="margin:0; font-size:26px; color:#111827;">
//                 You’re a Builder. Act Like It.
//               </h1>
//             </td>
//           </tr>

//           <tr>
//             <td style="padding:0 32px 20px; font-size:16px; color:#374151;">
//               <p>Builders don’t wait for motivation. Builders move first.</p>
//               <p>Read this slowly and let your mind answer:</p>
//             </td>
//           </tr>

//           <tr>
//             <td style="padding:0 32px 24px;">
//               <table width="100%" style="background:#f9fafb; border-radius:6px;">
//                 <tr>
//                   <td style="padding:20px;">
//                     <p>• Why do I finish what I start?</p>
//                     <p>• Why does starting feel easy now?</p>
//                     <p>• Why does building calm my mind?</p>
//                   </td>
//                 </tr>
//               </table>
//             </td>
//           </tr>

//           <tr>
//             <td style="padding:0 32px 32px; text-align:center;">
//               <a
//                 href="https://yourdomain.com/track/click?eventId=${eventId}&target=https%3A%2F%2Fyourapp.com%2Fstart"
//                 style="display:inline-block; padding:14px 26px; background:#111827; color:#fff; text-decoration:none; border-radius:6px;"
//               >
//                 Start Building Now
//               </a>
//             </td>
//           </tr>

//           <tr>
//             <td style="padding:20px; background:#f3f4f6; font-size:13px; text-align:center;">
//               <a href="{{unsubscribe_url}}">Unsubscribe</a>
//             </td>
//           </tr>

//         </table>

//         <!-- OPEN TRACKING PIXEL -->
//         <img
//           src="https://yourdomain.com/track/open?eventId=${eventId}"
//           width="1"
//           height="1"
//           style="display:none;"
//           alt=""
//         />

//       </td>
//     </tr>
//   </table>
// </body>
// </html>
// `,
//     });

//     console.log({ data });

//     console.log("Email sent successfully via Resend:", response);
//     return {
//       success: true,
//       messageId: response.data?.id,
//     };
//   } catch (error) {
//     console.error("Error sending email via Resend:", error);
//     throw error;
//   }
// }

// /**
//  * Send a notification email (e.g., test results to parent)
//  */
// export async function sendNotificationEmail({
//   to,
//   subject,
//   html,
//   replyTo,
// }: {
//   to: string;
//   subject: string;
//   html: string;
//   replyTo?: string;
// }) {
//   try {
//     const response = await resend.emails.send({
//       from: "PhishGuard <notifications@resend.dev>",
//       to,
//       subject,
//       html,
//       replyTo,
//       tags: [
//         {
//           name: "type",
//           value: "notification",
//         },
//       ],
//     });

//     return {
//       success: true,
//       messageId: response.data?.id,
//     };
//   } catch (error) {
//     console.error("Error sending notification email:", error);
//     throw error;
//   }
// }

// /**
//  * Verify Resend configuration
//  */
// export async function verifyResendConfig() {
//   if (!process.env.RESEND_API_KEY) {
//     throw new Error("Resend API key not configured");
//   }

//   try {
//     // Test the configuration by getting API keys info
//     const response = await resend.apiKeys.list();
//     return {
//       success: true,
//       configured: true,
//     };
//   } catch (error) {
//     console.error("Resend configuration error:", error);
//     return {
//       success: false,
//       error,
//     };
//   }
// }
