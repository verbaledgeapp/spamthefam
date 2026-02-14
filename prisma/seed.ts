// prisma/seed.ts
import prisma from "@/lib/prisma";

// ── Helpers ──
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);
const hoursAgo = (n: number) => new Date(Date.now() - n * 3600000);
const daysFromNow = (n: number) => new Date(Date.now() + n * 86400000);

async function main() {
  console.log("🌱 Start seeding...\n");

  // ════════════════════════════════════
  // 1. CREATE DEMO USER
  // ════════════════════════════════════
  console.log("👤 Creating demo user...");
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@spamthefam.com" },
    update: {},
    create: {
      id: "demo_user_12345",
      email: "demo@spamthefam.com",
      name: "Adrian",
      emailVerified: true,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Adrian",
      plan: "family",
      notifyOnClick: true,
      notifyOnFail: true,
      weeklySummary: true,
    },
  });
  console.log(`   ✓ Created user: ${demoUser.name} (${demoUser.email})\n`);

  // Account (Better Auth credential provider)
  await prisma.account.create({
    data: {
      id: "demo_account_12345",
      accountId: demoUser.id,
      providerId: "credential",
      userId: demoUser.id,
      password: "$2b$10$placeholder_hashed_password_for_seed",
    },
  });
  console.log(`   ✓ Created credential account\n`);

  // ════════════════════════════════════
  // 2. CREATE BRANDS
  // ════════════════════════════════════
  console.log("🏢 Creating brands...");
  const brands = [
    {
      name: "Amazon",
      icon: "📦",
      description:
        "Fake Amazon package delivery and account security notifications",
      category: "E-commerce",
      popularityLevel: 95,
      isCustom: false,
    },
    {
      name: "PayPal",
      icon: "💳",
      description:
        "Suspicious account activity and payment verification requests",
      category: "Financial Services",
      popularityLevel: 88,
      isCustom: false,
    },
    {
      name: "Netflix",
      icon: "🎬",
      description: "Subscription renewal and payment update notifications",
      category: "Entertainment",
      popularityLevel: 82,
      isCustom: false,
    },
    {
      name: "Bank of America",
      icon: "🏦",
      description:
        "Account alerts, fraud warnings, and urgent security updates",
      category: "Banking",
      popularityLevel: 75,
      isCustom: false,
    },
    {
      name: "Apple",
      icon: "📱",
      description:
        "iCloud security alerts and App Store purchase confirmations",
      category: "Technology",
      popularityLevel: 90,
      isCustom: false,
    },
    {
      name: "Coinbase",
      icon: "₿",
      description: "Crypto exchange login alerts and withdrawal confirmations",
      category: "Crypto",
      popularityLevel: 65,
      isCustom: false,
    },
    {
      name: "Microsoft",
      icon: "💻",
      description: "Security alerts and subscription renewal notifications",
      category: "Technology",
      popularityLevel: 92,
      isCustom: false,
    },
    {
      name: "IRS",
      icon: "🏛️",
      description: "Tax notices, refund claims, and urgent compliance warnings",
      category: "Government",
      popularityLevel: 60,
      isCustom: false,
    },
  ];

  const createdBrands = [];
  for (const brand of brands) {
    const created = await prisma.brand.create({ data: brand });
    createdBrands.push(created);
    console.log(`   ✓ ${created.name}`);
  }
  console.log("");

  // Helper to find brand by name
  const brand = (name: string) => createdBrands.find((b) => b.name === name)!;

  // ════════════════════════════════════
  // 3. CREATE GROUPS
  // ════════════════════════════════════
  console.log("👥 Creating groups...");
  const groups = [
    { name: "Family", userId: demoUser.id },
    { name: "Friends", userId: demoUser.id },
    { name: "Coworkers", userId: demoUser.id },
  ];

  const createdGroups = [];
  for (const group of groups) {
    const created = await prisma.group.create({ data: group });
    createdGroups.push(created);
    console.log(`   ✓ ${created.name}`);
  }
  console.log("");

  // ════════════════════════════════════
  // 4. CREATE PARTICIPANTS
  // ════════════════════════════════════
  console.log("🧑‍💼 Creating participants...");
  const participants = [
    // Family
    {
      name: "Dad",
      email: "dad@family.com",
      phone: "+1-555-0101",
      groupId: createdGroups[0].id,
      userId: demoUser.id,
    },
    {
      name: "Mom",
      email: "mom@family.com",
      phone: "+1-555-0102",
      groupId: createdGroups[0].id,
      userId: demoUser.id,
    },
    {
      name: "Uncle Jim",
      email: "jim@family.com",
      phone: "+1-555-0103",
      groupId: createdGroups[0].id,
      userId: demoUser.id,
    },
    {
      name: "Sarah (Sister)",
      email: "sarah@family.com",
      phone: "+1-555-0104",
      groupId: createdGroups[0].id,
      userId: demoUser.id,
    },
    // Friends
    {
      name: "Mike",
      email: "mike@friends.com",
      phone: "+1-555-0201",
      groupId: createdGroups[1].id,
      userId: demoUser.id,
    },
    {
      name: "Lisa",
      email: "lisa@friends.com",
      phone: null,
      groupId: createdGroups[1].id,
      userId: demoUser.id,
    },
    // Coworkers
    {
      name: "Alex Kumar",
      email: "alex.k@company.com",
      phone: "+1-555-0301",
      groupId: createdGroups[2].id,
      userId: demoUser.id,
    },
    {
      name: "Jessica Park",
      email: "jessica.p@company.com",
      phone: "+1-555-0302",
      groupId: createdGroups[2].id,
      userId: demoUser.id,
    },
    // No group
    {
      name: "John Doe",
      email: "john.d@example.com",
      phone: "+1-555-0401",
      groupId: null,
      userId: demoUser.id,
    },
  ];

  const createdParticipants = [];
  for (const p of participants) {
    const created = await prisma.participant.create({ data: p });
    createdParticipants.push(created);
    console.log(`   ✓ ${created.name} (${created.email})`);
  }
  console.log("");

  // Helper to find participant by name
  const participant = (name: string) =>
    createdParticipants.find((p) => p.name === name)!;

  // ════════════════════════════════════
  // 5. BRAND BOOKMARKS
  // ════════════════════════════════════
  console.log("🔖 Creating brand bookmarks...");
  const bookmarks = [
    {
      participantId: participant("Dad").id,
      brandId: brand("Amazon").id,
      notes: "Has Prime, orders weekly",
    },
    {
      participantId: participant("Dad").id,
      brandId: brand("PayPal").id,
      notes: "Uses for eBay purchases",
    },
    {
      participantId: participant("Dad").id,
      brandId: brand("Coinbase").id,
      notes: "Bought Bitcoin last year — HIGH PRIORITY",
    },
    {
      participantId: participant("Dad").id,
      brandId: brand("Bank of America").id,
      notes: "Primary bank account",
    },
    {
      participantId: participant("Mom").id,
      brandId: brand("Amazon").id,
      notes: "Amazon shopper",
    },
    {
      participantId: participant("Mom").id,
      brandId: brand("Netflix").id,
      notes: "Manages family Netflix account",
    },
    {
      participantId: participant("Mom").id,
      brandId: brand("Apple").id,
      notes: "Uses iCloud for photos",
    },
    {
      participantId: participant("Uncle Jim").id,
      brandId: brand("Amazon").id,
      notes: null,
    },
    {
      participantId: participant("Uncle Jim").id,
      brandId: brand("Bank of America").id,
      notes: "Checks balance online",
    },
    {
      participantId: participant("Sarah (Sister)").id,
      brandId: brand("Netflix").id,
      notes: null,
    },
    {
      participantId: participant("Sarah (Sister)").id,
      brandId: brand("Apple").id,
      notes: "iPhone and MacBook user",
    },
    {
      participantId: participant("Mike").id,
      brandId: brand("Coinbase").id,
      notes: "Active crypto trader",
    },
    {
      participantId: participant("Mike").id,
      brandId: brand("PayPal").id,
      notes: null,
    },
    {
      participantId: participant("Alex Kumar").id,
      brandId: brand("Microsoft").id,
      notes: "Uses for work",
    },
  ];

  for (const b of bookmarks) {
    await prisma.participantBrandBookmark.create({ data: b });
  }
  console.log(`   ✓ Created ${bookmarks.length} brand bookmarks\n`);

  // ════════════════════════════════════
  // 6. LANDING PAGES
  // ════════════════════════════════════
  console.log("🎭 Creating landing pages...");

  const amazonLandingPage = await prisma.landingPage.create({
    data: {
      name: "Amazon Account Verification",
      brandId: brand("Amazon").id,
      title: "Amazon - Verify Your Account",
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Amazon - Verify Your Account</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, sans-serif; background: #eaeded; min-height: 100vh; padding: 20px; }
  .container { max-width: 400px; margin: 40px auto; background: white; border: 1px solid #ddd; border-radius: 4px; padding: 20px; }
  h1 { font-size: 28px; margin-bottom: 10px; }
  .alert { background: #fff3cd; border: 1px solid #ffc107; padding: 10px; margin-bottom: 20px; border-radius: 4px; }
  .form-group { margin-bottom: 15px; }
  label { display: block; font-size: 14px; font-weight: 700; margin-bottom: 5px; }
  input { width: 100%; padding: 8px; font-size: 14px; border: 1px solid #a6a6a6; border-radius: 3px; }
  .button { background: #f0c14b; border: 1px solid #a88734; padding: 8px; font-size: 14px; cursor: pointer; width: 100%; border-radius: 3px; margin-top: 10px; }
</style></head>
<body>
  <div class="container">
    <h1>Verify Your Account</h1>
    <div class="alert">⚠️ Unusual activity detected on your account</div>
    <form id="loginForm">
      <div class="form-group"><label>Email</label><input type="email" required /></div>
      <div class="form-group"><label>Password</label><input type="password" required /></div>
      <button type="submit" class="button">Continue</button>
    </form>
  </div>
</body></html>`,
      hasUsernameField: false,
      hasPasswordField: true,
      hasEmailField: true,
      hasPhoneField: false,
      redirectToWarning: true,
      isActive: true,
      createdById: demoUser.id,
    },
  });
  console.log(`   ✓ Amazon Account Verification`);

  const paypalLandingPage = await prisma.landingPage.create({
    data: {
      name: "PayPal Payment Verification",
      brandId: brand("PayPal").id,
      title: "Verify Your Payment - PayPal",
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Verify Payment - PayPal</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Helvetica Neue", Arial, sans-serif; background: #f5f7fa; min-height: 100vh; padding: 20px; }
  .container { max-width: 400px; margin: 40px auto; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 40px; }
  .logo { text-align: center; margin-bottom: 30px; font-size: 32px; font-weight: bold; color: #003087; }
  h1 { font-size: 20px; margin-bottom: 20px; text-align: center; }
  .form-group { margin-bottom: 20px; }
  label { display: block; font-size: 14px; margin-bottom: 8px; }
  input { width: 100%; padding: 12px; font-size: 14px; border: 1px solid #cbd2d6; border-radius: 4px; }
  .button { background: #0070ba; color: white; border: none; padding: 14px; font-size: 16px; font-weight: 600; cursor: pointer; width: 100%; border-radius: 24px; margin-top: 10px; }
</style></head>
<body>
  <div class="container">
    <div class="logo">PayPal</div>
    <h1>Verify Your Payment</h1>
    <form id="loginForm">
      <div class="form-group"><label>Email</label><input type="email" required /></div>
      <div class="form-group"><label>Password</label><input type="password" required /></div>
      <button type="submit" class="button">Continue</button>
    </form>
  </div>
</body></html>`,
      hasUsernameField: false,
      hasPasswordField: true,
      hasEmailField: true,
      hasPhoneField: false,
      redirectToWarning: true,
      isActive: true,
      createdById: demoUser.id,
    },
  });
  console.log(`   ✓ PayPal Payment Verification`);

  const microsoftLandingPage = await prisma.landingPage.create({
    data: {
      name: "Microsoft Login",
      brandId: brand("Microsoft").id,
      title: "Sign in to your Microsoft account",
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Sign in - Microsoft</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Segoe UI", sans-serif; background: #fff; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
  .card { max-width: 440px; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.2); padding: 44px; }
  h1 { font-size: 24px; font-weight: 600; margin-bottom: 16px; }
  .form-group { margin-bottom: 24px; }
  label { display: block; font-size: 15px; margin-bottom: 8px; }
  input { width: 100%; padding: 8px 12px; font-size: 15px; border: 1px solid #8a8886; }
  .button { background: #0067b8; color: white; border: none; padding: 10px 12px; font-size: 15px; font-weight: 600; cursor: pointer; width: 100%; }
</style></head>
<body>
  <div class="card">
    <h1>Sign in</h1>
    <form id="loginForm">
      <div class="form-group"><label>Email, phone, or Skype</label><input type="text" required /></div>
      <div class="form-group"><label>Password</label><input type="password" required /></div>
      <button type="submit" class="button">Sign in</button>
    </form>
  </div>
</body></html>`,
      hasUsernameField: true,
      hasPasswordField: true,
      hasEmailField: false,
      hasPhoneField: false,
      redirectToWarning: true,
      isActive: true,
      createdById: demoUser.id,
    },
  });
  console.log(`   ✓ Microsoft Login`);

  const coinbaseLandingPage = await prisma.landingPage.create({
    data: {
      name: "Coinbase 2FA Verification",
      brandId: brand("Coinbase").id,
      title: "Coinbase - Verify Login",
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Coinbase - Verify Login</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, sans-serif; background: #fff; min-height: 100vh; display: flex; justify-content: center; align-items: center; }
  .container { max-width: 380px; padding: 30px; text-align: center; }
  h1 { font-size: 24px; margin-bottom: 12px; }
  p { color: #666; margin-bottom: 24px; }
  input { width: 100%; padding: 14px; font-size: 18px; text-align: center; border: 2px solid #e2e2e2; border-radius: 8px; letter-spacing: 6px; }
  .button { background: #0052ff; color: white; border: none; padding: 14px; font-size: 16px; font-weight: 600; cursor: pointer; width: 100%; border-radius: 8px; margin-top: 16px; }
</style></head>
<body>
  <div class="container">
    <h1>Verify your login</h1>
    <p>Enter the 6-digit code sent to your phone.</p>
    <form id="loginForm">
      <input type="text" placeholder="000000" maxlength="6" required />
      <button type="submit" class="button">Verify</button>
    </form>
  </div>
</body></html>`,
      hasUsernameField: false,
      hasPasswordField: false,
      hasEmailField: false,
      hasPhoneField: true,
      redirectToWarning: true,
      isActive: true,
      createdById: demoUser.id,
    },
  });
  console.log(`   ✓ Coinbase 2FA Verification\n`);

  // ════════════════════════════════════
  // 7. EMAIL TEMPLATES (with nested emailTemplate)
  // ════════════════════════════════════
  console.log("📧 Creating email templates...");

  const amazonTemplate = await prisma.template.create({
    data: {
      brandId: brand("Amazon").id,
      name: "Suspicious Order Confirmation",
      description: "Fake order shipped notification — credential harvest",
      medium: "EMAIL",
      difficulty: 7,
      isCustom: false,
      content: { type: "order_confirmation", orderNumber: "#304-1928374" },
      emailTemplate: {
        create: {
          subject: "Your Amazon order has shipped!",
          fromName: "Amazon.com",
          fromEmail: "ship-confirm@amaz0n-notifications.com",
          preheader: "Track your package now",
          htmlBody: `<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;max-width:600px;margin:0 auto}.alert{background:#fff3cd;padding:15px;border:1px solid #ffc107;border-radius:4px;margin:20px 0}.button{display:inline-block;background:#ff9900;color:white;padding:12px 30px;text-decoration:none;border-radius:4px}</style></head><body><h1 style="color:#c7511f">Your order has shipped!</h1><div class="alert"><strong>Order #304-1928374 — You didn't order this?</strong></div><p>Shipped to: Unknown address</p><p style="text-align:center;margin:30px 0"><a href="{{TRACKING_URL}}/link/amazon-verify" class="button">Verify Your Account Now</a></p><p>Or <a href="{{TRACKING_URL}}/link/amazon-review">review your recent activity</a>.</p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Amazon - Suspicious Order Confirmation`);

  const amazonLockedTemplate = await prisma.template.create({
    data: {
      brandId: brand("Amazon").id,
      name: "Account Locked",
      description: "Unusual sign-in activity warning",
      medium: "EMAIL",
      difficulty: 5,
      isCustom: false,
      content: { type: "account_locked" },
      emailTemplate: {
        create: {
          subject: "Action Required: Your Amazon account has been locked",
          fromName: "Amazon Security",
          fromEmail: "security@amaz0n-alerts.com",
          preheader: "Verify your identity to unlock",
          htmlBody: `<html><body><h1>Account Locked</h1><p>We've detected unusual sign-in activity on your Amazon account.</p><p>Location: Moscow, Russia</p><p><a href="{{TRACKING_URL}}/link/amazon-unlock">Unlock Your Account</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Amazon - Account Locked`);

  const paypalTemplate = await prisma.template.create({
    data: {
      brandId: brand("PayPal").id,
      name: "Unusual Activity Alert",
      description: "Suspicious payment verification request",
      medium: "EMAIL",
      difficulty: 6,
      isCustom: false,
      content: { type: "unusual_activity", amount: "$847.99" },
      emailTemplate: {
        create: {
          subject: "Important: Verify Your Recent Payment",
          fromName: "PayPal Security",
          fromEmail: "service@paypa1-security.com",
          preheader: "A payment of $847.99 requires your confirmation",
          htmlBody: `<html><body><h1>Payment Verification Required</h1><p>We noticed a payment of <strong>$847.99</strong> from your account.</p><p>Merchant: Electronics World Inc.</p><p><a href="{{TRACKING_URL}}/link/paypal-verify">Verify This Payment</a></p><p>If you didn't make this payment, <a href="{{TRACKING_URL}}/link/paypal-dispute">dispute it immediately</a>.</p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ PayPal - Unusual Activity Alert`);

  const netflixTemplate = await prisma.template.create({
    data: {
      brandId: brand("Netflix").id,
      name: "Payment Failed",
      description: "Payment method declined notification",
      medium: "EMAIL",
      difficulty: 6,
      isCustom: false,
      content: { type: "payment_failed" },
      emailTemplate: {
        create: {
          subject: "Your Netflix payment was declined",
          fromName: "Netflix",
          fromEmail: "billing@netfl1x-account.com",
          preheader: "Update your payment method",
          htmlBody: `<html><body><h1>Payment Declined</h1><p>We were unable to process your payment. Your account will be suspended in 24 hours.</p><p><a href="{{TRACKING_URL}}/link/netflix-update">Update Payment Method</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Netflix - Payment Failed`);

  const microsoftTemplate = await prisma.template.create({
    data: {
      brandId: brand("Microsoft").id,
      name: "Security Update Required",
      description: "Microsoft account security update required",
      medium: "EMAIL",
      difficulty: 5,
      isCustom: false,
      content: { type: "security_update" },
      emailTemplate: {
        create: {
          subject: "Microsoft Account: Security Update Required",
          fromName: "Microsoft Account Team",
          fromEmail: "account-security@micros0ft-alerts.com",
          preheader: "Update your security info to keep your account safe",
          htmlBody: `<html><body><h2>Security Update Required</h2><p>We've detected that your Microsoft account security information is out of date.</p><p>Please update within 48 hours to avoid restrictions.</p><p><a href="{{TRACKING_URL}}/link/microsoft-update">Update Security Info</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Microsoft - Security Update`);

  const coinbaseTemplate = await prisma.template.create({
    data: {
      brandId: brand("Coinbase").id,
      name: "New Device Login",
      description: "Login from unknown device alert",
      medium: "EMAIL",
      difficulty: 8,
      isCustom: false,
      content: { type: "new_device", device: "Windows PC, Chicago IL" },
      emailTemplate: {
        create: {
          subject: "New device login to your Coinbase account",
          fromName: "Coinbase",
          fromEmail: "security@c0inbase-alerts.com",
          preheader: "Was this you?",
          htmlBody: `<html><body><h1>New Sign-In Detected</h1><p>We detected a login from a new device:</p><p>Device: Windows PC<br>Location: Chicago, IL<br>Time: 3:42 AM</p><p><a href="{{TRACKING_URL}}/link/coinbase-verify">This wasn't me — Secure Account</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Coinbase - New Device Login`);

  const coinbaseWithdrawTemplate = await prisma.template.create({
    data: {
      brandId: brand("Coinbase").id,
      name: "Withdrawal Confirmation",
      description: "Confirm BTC withdrawal — urgent",
      medium: "EMAIL",
      difficulty: 9,
      isCustom: false,
      content: { type: "withdrawal", amount: "0.5 BTC" },
      emailTemplate: {
        create: {
          subject: "Confirm your Bitcoin withdrawal - 0.5 BTC",
          fromName: "Coinbase",
          fromEmail: "noreply@c0inbase-confirm.com",
          preheader: "Withdrawal pending your confirmation",
          htmlBody: `<html><body><h1>Withdrawal Pending</h1><p>A withdrawal of <strong>0.5 BTC ($21,350)</strong> was initiated from your account.</p><p><a href="{{TRACKING_URL}}/link/coinbase-confirm">Confirm Withdrawal</a></p><p><a href="{{TRACKING_URL}}/link/coinbase-cancel">Cancel — This wasn't me</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Coinbase - Withdrawal Confirmation`);

  const bankAlertTemplate = await prisma.template.create({
    data: {
      brandId: brand("Bank of America").id,
      name: "Fraud Alert",
      description: "Suspicious transaction detected",
      medium: "EMAIL",
      difficulty: 7,
      isCustom: false,
      content: { type: "fraud_alert", amount: "$2,450.00" },
      emailTemplate: {
        create: {
          subject: "FRAUD ALERT: Suspicious transaction on your account",
          fromName: "Bank of America",
          fromEmail: "alerts@bankofamer1ca-secure.com",
          preheader: "Immediate action required",
          htmlBody: `<html><body><h1>🚨 Fraud Alert</h1><p>A suspicious transaction of <strong>$2,450.00</strong> was detected on your account.</p><p>Merchant: International Wire Transfer</p><p><a href="{{TRACKING_URL}}/link/boa-review">Review Transaction</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Bank of America - Fraud Alert`);

  const appleTemplate = await prisma.template.create({
    data: {
      brandId: brand("Apple").id,
      name: "Apple ID Disabled",
      description: "Your Apple ID has been disabled",
      medium: "EMAIL",
      difficulty: 6,
      isCustom: false,
      content: { type: "apple_id_disabled" },
      emailTemplate: {
        create: {
          subject: "Your Apple ID has been disabled",
          fromName: "Apple",
          fromEmail: "noreply@app1e-id.com",
          preheader: "Verify to unlock your Apple ID",
          htmlBody: `<html><body><h1>Apple ID Disabled</h1><p>Your Apple ID has been disabled for security reasons.</p><p><a href="{{TRACKING_URL}}/link/apple-verify">Verify Your Identity</a></p></body></html>`,
          includeTracking: true,
        },
      },
    },
  });
  console.log(`   ✓ Apple - ID Disabled\n`);

  // ════════════════════════════════════
  // 8. SMS TEMPLATE
  // ════════════════════════════════════
  console.log("📱 Creating SMS template...");
  const smsTemplate = await prisma.template.create({
    data: {
      brandId: brand("Bank of America").id,
      name: "Bank SMS Fraud Alert",
      description: "Bank of America fraud alert SMS",
      medium: "SMS",
      difficulty: 6,
      isCustom: false,
      content: { type: "sms_fraud_alert" },
      smsTemplate: {
        create: {
          message:
            "Bank of America ALERT: Suspicious charge of $1,247.00 detected. Reply YES to confirm or NO to block. Or click {{TRACKING_URL}}/link/boa-sms to review.",
          fromNumber: "+1-888-555-0100",
          maxLength: 160,
          includeShortUrl: true,
        },
      },
    },
  });
  console.log(`   ✓ Bank of America SMS Alert\n`);

  // ════════════════════════════════════
  // 9. TEST POINTS
  // ════════════════════════════════════
  console.log("🎯 Creating test points...");

  const testPointConfigs = [
    { templateId: amazonTemplate.id, name: "Amazon" },
    { templateId: paypalTemplate.id, name: "PayPal" },
    { templateId: microsoftTemplate.id, name: "Microsoft" },
    { templateId: coinbaseTemplate.id, name: "Coinbase" },
    { templateId: bankAlertTemplate.id, name: "BofA" },
  ];

  for (const cfg of testPointConfigs) {
    await prisma.testPoint.createMany({
      data: [
        {
          templateId: cfg.templateId,
          type: "LINK",
          label: "Main CTA Link Click",
          scoreValue: -10,
          order: 1,
          severity: 2,
          metadata: { indicator: "Clicked suspicious link" },
        },
        {
          templateId: cfg.templateId,
          type: "FORM_SUBMIT",
          label: "Credential Submission",
          scoreValue: -25,
          order: 2,
          severity: 4,
          metadata: { indicator: "Entered credentials on fake page" },
        },
        {
          templateId: cfg.templateId,
          type: "PAGE_VIEW",
          label: "Landing Page View",
          scoreValue: 0,
          order: 0,
          severity: 1,
          metadata: { indicator: "Arrived at fake page" },
        },
      ],
    });
    console.log(`   ✓ ${cfg.name} test points`);
  }
  console.log("");

  // ════════════════════════════════════
  // 10. TRACKABLE LINKS
  // ════════════════════════════════════
  console.log("🔗 Creating trackable links...");

  const linkConfigs = [
    {
      templateId: amazonTemplate.id,
      landingPageId: amazonLandingPage.id,
      label: "Verify Account Button",
    },
    {
      templateId: paypalTemplate.id,
      landingPageId: paypalLandingPage.id,
      label: "Verify Payment Button",
    },
    {
      templateId: microsoftTemplate.id,
      landingPageId: microsoftLandingPage.id,
      label: "Update Security Info",
    },
    {
      templateId: coinbaseTemplate.id,
      landingPageId: coinbaseLandingPage.id,
      label: "Secure Account Button",
    },
    {
      templateId: bankAlertTemplate.id,
      landingPageId: null,
      label: "Review Transaction",
    },
  ];

  for (const cfg of linkConfigs) {
    await prisma.trackableLink.create({
      data: {
        templateId: cfg.templateId,
        type: cfg.landingPageId ? "CREDENTIAL_HARVEST" : "EXTERNAL_REDIRECT",
        label: cfg.label,
        landingPageId: cfg.landingPageId,
        position: 0,
      },
    });
    console.log(`   ✓ ${cfg.label}`);
  }
  console.log("");

  // ════════════════════════════════════
  // 11. CAMPAIGNS
  // ════════════════════════════════════
  console.log("🎯 Creating campaigns...");

  const campaignHoliday = await prisma.campaign.create({
    data: {
      name: "Holiday Scam Test",
      userId: demoUser.id,
      groupId: createdGroups[0].id,
      status: "ACTIVE",
      schedule: "SPREAD_1_WEEK",
      scheduledStartAt: daysAgo(7),
      scheduledEndAt: daysFromNow(7),
      expiresAfterHours: 72,
      description:
        "Testing the whole family with holiday-themed phishing attacks",
    },
  });
  console.log(`   ✓ ${campaignHoliday.name} (ACTIVE)`);

  const campaignCrypto = await prisma.campaign.create({
    data: {
      name: "Dad's Crypto Protection",
      userId: demoUser.id,
      status: "COMPLETED",
      schedule: "IMMEDIATE",
      scheduledStartAt: daysAgo(14),
      expiresAfterHours: 48,
      description:
        "Targeted crypto phishing tests for Dad after the real incident",
    },
  });
  console.log(`   ✓ ${campaignCrypto.name} (COMPLETED)`);

  const campaignDraft = await prisma.campaign.create({
    data: {
      name: "Spring Awareness Campaign",
      userId: demoUser.id,
      groupId: createdGroups[1].id,
      status: "DRAFT",
      schedule: "SPREAD_2_WEEKS",
      description: "Upcoming campaign for friends group",
    },
  });
  console.log(`   ✓ ${campaignDraft.name} (DRAFT)\n`);

  // Campaign participants
  console.log("👥 Linking participants to campaigns...");
  const campaignParticipantData = [
    // Holiday — whole family
    { campaignId: campaignHoliday.id, participantId: participant("Dad").id },
    { campaignId: campaignHoliday.id, participantId: participant("Mom").id },
    {
      campaignId: campaignHoliday.id,
      participantId: participant("Uncle Jim").id,
    },
    {
      campaignId: campaignHoliday.id,
      participantId: participant("Sarah (Sister)").id,
    },
    // Crypto — just Dad
    { campaignId: campaignCrypto.id, participantId: participant("Dad").id },
    // Draft — friends
    { campaignId: campaignDraft.id, participantId: participant("Mike").id },
    { campaignId: campaignDraft.id, participantId: participant("Lisa").id },
  ];

  for (const cp of campaignParticipantData) {
    await prisma.campaignParticipant.create({ data: cp });
  }
  console.log(
    `   ✓ Linked ${campaignParticipantData.length} campaign participants\n`,
  );

  // ════════════════════════════════════
  // 12. TEST ACTIONS + EVENTS + GRADE BREAKDOWNS + CREDENTIAL SUBMISSIONS
  // ════════════════════════════════════
  console.log("🧪 Creating test actions with events...");

  // ── Dad: Clicked & submitted on Amazon (Holiday campaign) ──
  const test1 = await prisma.testAction.create({
    data: {
      participantId: participant("Dad").id,
      templateId: amazonTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(5),
      deliveredAt: new Date(daysAgo(5).getTime() + 30000),
      completedAt: daysAgo(4),
      expiresAt: new Date(daysAgo(5).getTime() + 72 * 3600000),
      score: 15,
      grade: "F",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      {
        testActionId: test1.id,
        type: "SENT",
        occurredAt: daysAgo(5),
        metadata: { provider: "resend" },
      },
      {
        testActionId: test1.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(5).getTime() + 30000),
      },
      {
        testActionId: test1.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(5).getTime() + 480000),
        metadata: { ipAddress: "192.168.1.100", userAgent: "Mozilla/5.0" },
      },
      {
        testActionId: test1.id,
        type: "CLICKED",
        occurredAt: new Date(daysAgo(5).getTime() + 540000),
        value: "verify-button",
      },
      {
        testActionId: test1.id,
        type: "SUBMITTED",
        occurredAt: new Date(daysAgo(5).getTime() + 720000),
        value: "login-form",
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test1.id,
      timeToOpen: 480,
      timeToClick: 540,
      reportedAsPhish: false,
      dataSubmitted: true,
      openedDeduction: 10,
      clickedDeduction: 30,
      dataDeduction: 45,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "CRITICAL",
      feedback:
        "Opened quickly, clicked the link, and submitted credentials on the fake Amazon login. Extremely high-risk behavior.",
    },
  });

  await prisma.credentialSubmission.create({
    data: {
      testActionId: test1.id,
      landingPageId: amazonLandingPage.id,
      usernameEntered: false,
      passwordEntered: true,
      emailEntered: true,
      phoneEntered: false,
      fieldsFilled: 2,
      totalFields: 2,
      timeOnPage: 45,
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    },
  });
  console.log(`   ✓ Dad - Amazon order (F, clicked + submitted)`);

  // ── Dad: Clicked PayPal link (Holiday campaign) ──
  const test2 = await prisma.testAction.create({
    data: {
      participantId: participant("Dad").id,
      templateId: paypalTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(3),
      deliveredAt: new Date(daysAgo(3).getTime() + 30000),
      completedAt: daysAgo(2),
      expiresAt: new Date(daysAgo(3).getTime() + 72 * 3600000),
      score: 30,
      grade: "F",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test2.id, type: "SENT", occurredAt: daysAgo(3) },
      {
        testActionId: test2.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(3).getTime() + 30000),
      },
      {
        testActionId: test2.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(3).getTime() + 900000),
      },
      {
        testActionId: test2.id,
        type: "CLICKED",
        occurredAt: new Date(daysAgo(3).getTime() + 1020000),
        value: "review-activity",
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test2.id,
      timeToOpen: 900,
      timeToClick: 1020,
      reportedAsPhish: false,
      dataSubmitted: false,
      openedDeduction: 10,
      clickedDeduction: 30,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "HIGH",
      feedback:
        "Clicked the phishing link but did not enter credentials. Still risky — the link alone could be malicious.",
    },
  });
  console.log(`   ✓ Dad - PayPal activity (F, clicked)`);

  // ── Dad: Coinbase login phishing (Crypto campaign) ──
  const test3 = await prisma.testAction.create({
    data: {
      participantId: participant("Dad").id,
      templateId: coinbaseTemplate.id,
      campaignId: campaignCrypto.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(12),
      deliveredAt: new Date(daysAgo(12).getTime() + 30000),
      completedAt: daysAgo(11),
      expiresAt: new Date(daysAgo(12).getTime() + 48 * 3600000),
      score: 15,
      grade: "F",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test3.id, type: "SENT", occurredAt: daysAgo(12) },
      {
        testActionId: test3.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(12).getTime() + 30000),
      },
      {
        testActionId: test3.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(12).getTime() + 180000),
      },
      {
        testActionId: test3.id,
        type: "CLICKED",
        occurredAt: new Date(daysAgo(12).getTime() + 240000),
      },
      {
        testActionId: test3.id,
        type: "SUBMITTED",
        occurredAt: new Date(daysAgo(12).getTime() + 360000),
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test3.id,
      timeToOpen: 180,
      timeToClick: 240,
      reportedAsPhish: false,
      dataSubmitted: true,
      openedDeduction: 10,
      clickedDeduction: 30,
      dataDeduction: 45,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "CRITICAL",
      feedback:
        "Fell for the Coinbase phishing within minutes and submitted a fake 2FA code. Mirrors the exact attack that led to the real crypto theft.",
    },
  });

  await prisma.credentialSubmission.create({
    data: {
      testActionId: test3.id,
      landingPageId: coinbaseLandingPage.id,
      usernameEntered: false,
      passwordEntered: false,
      emailEntered: false,
      phoneEntered: true,
      fieldsFilled: 1,
      totalFields: 1,
      timeOnPage: 22,
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    },
  });
  console.log(`   ✓ Dad - Coinbase login (F, clicked + submitted 2FA)`);

  // ── Mom: Ignored Netflix (Holiday) ──
  const test4 = await prisma.testAction.create({
    data: {
      participantId: participant("Mom").id,
      templateId: netflixTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(5),
      deliveredAt: new Date(daysAgo(5).getTime() + 30000),
      completedAt: daysAgo(2),
      expiresAt: new Date(daysAgo(5).getTime() + 72 * 3600000),
      score: 100,
      grade: "A+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test4.id, type: "SENT", occurredAt: daysAgo(5) },
      {
        testActionId: test4.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(5).getTime() + 30000),
      },
      { testActionId: test4.id, type: "IGNORED", occurredAt: daysAgo(2) },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test4.id,
      timeToOpen: null,
      timeToClick: null,
      reportedAsPhish: false,
      dataSubmitted: false,
      openedDeduction: 0,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "LOW",
      feedback:
        "Did not open or interact with the phishing email at all. Great instinct!",
    },
  });
  console.log(`   ✓ Mom - Netflix payment (A+, ignored)`);

  // ── Mom: Clicked Amazon locked (Holiday) ──
  const test5 = await prisma.testAction.create({
    data: {
      participantId: participant("Mom").id,
      templateId: amazonLockedTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(3),
      deliveredAt: new Date(daysAgo(3).getTime() + 30000),
      completedAt: daysAgo(2),
      expiresAt: new Date(daysAgo(3).getTime() + 72 * 3600000),
      score: 55,
      grade: "C",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test5.id, type: "SENT", occurredAt: daysAgo(3) },
      {
        testActionId: test5.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(3).getTime() + 30000),
      },
      {
        testActionId: test5.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(3).getTime() + 7200000),
      },
      {
        testActionId: test5.id,
        type: "CLICKED",
        occurredAt: new Date(daysAgo(3).getTime() + 7500000),
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test5.id,
      timeToOpen: 7200,
      timeToClick: 7500,
      reportedAsPhish: false,
      dataSubmitted: false,
      openedDeduction: 10,
      clickedDeduction: 30,
      dataDeduction: 0,
      timeDeduction: 5,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "MEDIUM",
      feedback:
        "Opened the email and clicked the link but did not submit credentials.",
    },
  });
  console.log(`   ✓ Mom - Amazon locked (C, clicked)`);

  // ── Mom: Reported Apple phishing (Holiday) ──
  const test5b = await prisma.testAction.create({
    data: {
      participantId: participant("Mom").id,
      templateId: appleTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(1),
      deliveredAt: new Date(daysAgo(1).getTime() + 30000),
      completedAt: hoursAgo(20),
      expiresAt: new Date(daysAgo(1).getTime() + 72 * 3600000),
      score: 85,
      grade: "B+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test5b.id, type: "SENT", occurredAt: daysAgo(1) },
      {
        testActionId: test5b.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(1).getTime() + 30000),
      },
      {
        testActionId: test5b.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(1).getTime() + 3600000),
      },
      {
        testActionId: test5b.id,
        type: "REPORTED",
        occurredAt: new Date(daysAgo(1).getTime() + 3720000),
        metadata: { reportMethod: "email_client" },
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test5b.id,
      timeToOpen: 3600,
      timeToClick: null,
      reportedAsPhish: true,
      dataSubmitted: false,
      openedDeduction: 10,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 15,
      baseScore: 100,
      riskLevel: "LOW",
      feedback:
        "Opened the email but correctly identified it as suspicious and reported it!",
    },
  });
  console.log(`   ✓ Mom - Apple ID (B+, reported)`);

  // ── Uncle Jim: Opened Amazon (Holiday) ──
  const test6 = await prisma.testAction.create({
    data: {
      participantId: participant("Uncle Jim").id,
      templateId: amazonTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(4),
      deliveredAt: new Date(daysAgo(4).getTime() + 30000),
      completedAt: daysAgo(1),
      expiresAt: new Date(daysAgo(4).getTime() + 72 * 3600000),
      score: 60,
      grade: "C+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test6.id, type: "SENT", occurredAt: daysAgo(4) },
      {
        testActionId: test6.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(4).getTime() + 30000),
      },
      {
        testActionId: test6.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(4).getTime() + 14400000),
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test6.id,
      timeToOpen: 14400,
      timeToClick: null,
      reportedAsPhish: false,
      dataSubmitted: false,
      openedDeduction: 10,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "MEDIUM",
      feedback:
        "Opened the email but did not click any links. Better than clicking, but should have reported it.",
    },
  });
  console.log(`   ✓ Uncle Jim - Amazon order (C+, opened only)`);

  // ── Uncle Jim: Clicked + submitted bank fraud (Holiday) ──
  const test7 = await prisma.testAction.create({
    data: {
      participantId: participant("Uncle Jim").id,
      templateId: bankAlertTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(2),
      deliveredAt: new Date(daysAgo(2).getTime() + 30000),
      completedAt: daysAgo(1),
      expiresAt: new Date(daysAgo(2).getTime() + 72 * 3600000),
      score: 35,
      grade: "D+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test7.id, type: "SENT", occurredAt: daysAgo(2) },
      {
        testActionId: test7.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(2).getTime() + 30000),
      },
      {
        testActionId: test7.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(2).getTime() + 300000),
      },
      {
        testActionId: test7.id,
        type: "CLICKED",
        occurredAt: new Date(daysAgo(2).getTime() + 360000),
      },
      {
        testActionId: test7.id,
        type: "SUBMITTED",
        occurredAt: new Date(daysAgo(2).getTime() + 600000),
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test7.id,
      timeToOpen: 300,
      timeToClick: 360,
      reportedAsPhish: false,
      dataSubmitted: true,
      openedDeduction: 10,
      clickedDeduction: 30,
      dataDeduction: 25,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "HIGH",
      feedback:
        "Reacted very quickly to the fraud alert, clicked, and entered account details. Bank phishing is especially dangerous.",
    },
  });

  await prisma.credentialSubmission.create({
    data: {
      testActionId: test7.id,
      landingPageId: paypalLandingPage.id,
      usernameEntered: true,
      passwordEntered: true,
      emailEntered: true,
      phoneEntered: false,
      fieldsFilled: 3,
      totalFields: 3,
      timeOnPage: 38,
      ipAddress: "192.168.1.103",
      userAgent: "Mozilla/5.0 (iPad; CPU OS 16_0)",
    },
  });
  console.log(`   ✓ Uncle Jim - Bank fraud (D+, clicked + submitted)`);

  // ── Sarah: Ignored Netflix (Holiday) ──
  const test8 = await prisma.testAction.create({
    data: {
      participantId: participant("Sarah (Sister)").id,
      templateId: netflixTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(5),
      deliveredAt: new Date(daysAgo(5).getTime() + 30000),
      completedAt: daysAgo(2),
      expiresAt: new Date(daysAgo(5).getTime() + 72 * 3600000),
      score: 100,
      grade: "A+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test8.id, type: "SENT", occurredAt: daysAgo(5) },
      {
        testActionId: test8.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(5).getTime() + 30000),
      },
      { testActionId: test8.id, type: "IGNORED", occurredAt: daysAgo(2) },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test8.id,
      timeToOpen: null,
      timeToClick: null,
      reportedAsPhish: false,
      dataSubmitted: false,
      openedDeduction: 0,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 0,
      baseScore: 100,
      riskLevel: "LOW",
      feedback: "Completely ignored the phishing email. Excellent!",
    },
  });
  console.log(`   ✓ Sarah - Netflix sharing (A+, ignored)`);

  // ── Sarah: Reported Apple phishing (Holiday) ──
  const test9 = await prisma.testAction.create({
    data: {
      participantId: participant("Sarah (Sister)").id,
      templateId: appleTemplate.id,
      campaignId: campaignHoliday.id,
      status: "COMPLETED",
      actionType: "SCHEDULED",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(2),
      deliveredAt: new Date(daysAgo(2).getTime() + 30000),
      completedAt: daysAgo(1),
      expiresAt: new Date(daysAgo(2).getTime() + 72 * 3600000),
      score: 95,
      grade: "A",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test9.id, type: "SENT", occurredAt: daysAgo(2) },
      {
        testActionId: test9.id,
        type: "DELIVERED",
        occurredAt: new Date(daysAgo(2).getTime() + 30000),
      },
      {
        testActionId: test9.id,
        type: "OPENED",
        occurredAt: new Date(daysAgo(2).getTime() + 1800000),
      },
      {
        testActionId: test9.id,
        type: "REPORTED",
        occurredAt: new Date(daysAgo(2).getTime() + 1860000),
        metadata: { reportMethod: "email_client" },
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test9.id,
      timeToOpen: 1800,
      timeToClick: null,
      reportedAsPhish: true,
      dataSubmitted: false,
      openedDeduction: 5,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 15,
      baseScore: 100,
      riskLevel: "LOW",
      feedback:
        "Opened but immediately recognized it as phishing and reported it. Great awareness!",
    },
  });
  console.log(`   ✓ Sarah - Apple ID (A, reported)`);

  // ── Alex: Reported Microsoft (standalone test) ──
  const test10 = await prisma.testAction.create({
    data: {
      participantId: participant("Alex Kumar").id,
      templateId: microsoftTemplate.id,
      status: "COMPLETED",
      actionType: "ON_DEMAND",
      medium: "EMAIL",
      templateVersionAtSend: 1,
      sentAt: daysAgo(6),
      deliveredAt: new Date(daysAgo(6).getTime() + 30000),
      completedAt: daysAgo(6),
      score: 100,
      grade: "A+",
    },
  });

  await prisma.testEvent.createMany({
    data: [
      { testActionId: test10.id, type: "SENT", occurredAt: daysAgo(6) },
      {
        testActionId: test10.id,
        type: "REPORTED",
        occurredAt: new Date(daysAgo(6).getTime() + 60000),
        metadata: { reportMethod: "email_client" },
      },
    ],
  });

  await prisma.gradeBreakdown.create({
    data: {
      testActionId: test10.id,
      timeToOpen: null,
      timeToClick: null,
      reportedAsPhish: true,
      dataSubmitted: false,
      openedDeduction: 0,
      clickedDeduction: 0,
      dataDeduction: 0,
      timeDeduction: 0,
      reportBonus: 25,
      baseScore: 100,
      riskLevel: "LOW",
      feedback:
        "Perfect! Identified this as phishing and reported it immediately without even opening.",
    },
  });
  console.log(`   ✓ Alex - Microsoft security (A+, reported)\n`);

  // ════════════════════════════════════
  // 13. PARTICIPANT STATS
  // ════════════════════════════════════
  console.log("📈 Creating participant statistics...");

  const statsData = [
    {
      participantId: participant("Dad").id,
      totalTests: 3,
      passedTests: 0,
      failedTests: 3,
      averageTimeToOpen: 520,
      averageTimeToClick: 600,
      reportRate: 0,
      averageScore: 20,
      averageGrade: "F",
      currentRiskLevel: "CRITICAL" as const,
      improvementTrend: "STABLE" as const,
      lastTestDate: daysAgo(3),
    },
    {
      participantId: participant("Mom").id,
      totalTests: 3,
      passedTests: 1,
      failedTests: 2,
      averageTimeToOpen: 3600,
      averageTimeToClick: 7500,
      reportRate: 0.33,
      averageScore: 80,
      averageGrade: "B",
      currentRiskLevel: "MEDIUM" as const,
      improvementTrend: "IMPROVING" as const,
      lastTestDate: daysAgo(1),
    },
    {
      participantId: participant("Uncle Jim").id,
      totalTests: 2,
      passedTests: 0,
      failedTests: 2,
      averageTimeToOpen: 7350,
      averageTimeToClick: 360,
      reportRate: 0,
      averageScore: 47.5,
      averageGrade: "D+",
      currentRiskLevel: "HIGH" as const,
      improvementTrend: "DECLINING" as const,
      lastTestDate: daysAgo(2),
    },
    {
      participantId: participant("Sarah (Sister)").id,
      totalTests: 2,
      passedTests: 2,
      failedTests: 0,
      averageTimeToOpen: 1800,
      averageTimeToClick: null,
      reportRate: 0.5,
      averageScore: 97.5,
      averageGrade: "A",
      currentRiskLevel: "LOW" as const,
      improvementTrend: "STABLE" as const,
      lastTestDate: daysAgo(2),
    },
    {
      participantId: participant("Alex Kumar").id,
      totalTests: 1,
      passedTests: 1,
      failedTests: 0,
      averageTimeToOpen: null,
      averageTimeToClick: null,
      reportRate: 100,
      averageScore: 100,
      averageGrade: "A+",
      currentRiskLevel: "LOW" as const,
      improvementTrend: "UNKNOWN" as const,
      lastTestDate: daysAgo(6),
    },
  ];

  for (const s of statsData) {
    await prisma.participantStats.create({ data: s });
    const p = createdParticipants.find((cp) => cp.id === s.participantId)!;
    console.log(`   ✓ ${p.name}: ${s.averageGrade} (${s.currentRiskLevel})`);
  }
  console.log("");

  // ════════════════════════════════════
  // 14. EDUCATION PAGES
  // ════════════════════════════════════
  console.log("📚 Creating education pages...");

  const educationPages = [
    {
      medium: "EMAIL" as const,
      title: "How to Spot a Fake Amazon Email",
      slug: "fake-amazon-email",
      htmlContent:
        "<h1>This was a test!</h1><p>Here's how to tell this Amazon email was fake...</p><h2>Red Flags</h2><ul><li>The sender email was 'amaz0n' (zero instead of 'o')</li><li>The email created urgency about an order you didn't place</li><li>The link didn't go to amazon.com</li></ul><h2>What to do next time</h2><p>Always go directly to amazon.com instead of clicking links in emails.</p>",
      summary:
        "Check the sender address carefully and never click links about orders you don't remember placing.",
      redFlags: ["fake_sender", "urgency", "suspicious_link", "unknown_order"],
    },
    {
      medium: "EMAIL" as const,
      title: "How to Spot a Fake PayPal Alert",
      slug: "fake-paypal-alert",
      htmlContent:
        "<h1>This was a test!</h1><p>This PayPal email was a phishing attempt.</p><h2>Red Flags</h2><ul><li>PayPal never asks you to verify identity via email links</li><li>The sender domain wasn't paypal.com</li><li>The payment amount was designed to scare you into clicking</li></ul>",
      summary:
        "PayPal will never ask you to click a link to verify your identity. Always log in directly at paypal.com.",
      redFlags: [
        "fake_sender",
        "identity_verification",
        "urgency",
        "suspicious_domain",
      ],
    },
    {
      medium: "EMAIL" as const,
      title: "How to Spot a Fake Bank Alert",
      slug: "fake-bank-alert",
      htmlContent:
        "<h1>This was a test!</h1><p>Real banks will never send you links to verify transactions via email.</p><h2>Red Flags</h2><ul><li>Real fraud alerts ask you to CALL the number on your card</li><li>The email address wasn't from bankofamerica.com</li><li>Extreme urgency language</li></ul>",
      summary:
        "If you get a fraud alert, call the number on the back of your card — never click email links.",
      redFlags: [
        "fake_sender",
        "urgency",
        "financial_threat",
        "call_to_action",
      ],
    },
    {
      medium: "EMAIL" as const,
      title: "How to Spot a Fake Crypto Exchange Email",
      slug: "fake-crypto-email",
      htmlContent:
        "<h1>This was a test!</h1><p>Crypto phishing is especially dangerous because transactions are irreversible.</p><h2>Red Flags</h2><ul><li>Coinbase will never email you to confirm withdrawals</li><li>The sender domain was misspelled</li><li>Created panic about unauthorized access</li></ul>",
      summary:
        "Crypto transactions are irreversible. Always verify directly in the app, never through email links.",
      redFlags: [
        "fake_sender",
        "urgency",
        "crypto_specific",
        "irreversible_action",
      ],
    },
    {
      medium: "SMS" as const,
      title: "How to Spot a Fake SMS Verification Code",
      slug: "fake-sms-code",
      htmlContent:
        "<h1>This was a test!</h1><p>Fake verification codes via SMS are a common attack.</p><h2>Red Flags</h2><ul><li>You didn't request a verification code</li><li>The message includes a suspicious link</li><li>Real services never ask you to click links in 2FA messages</li></ul>",
      summary:
        "If you didn't request a verification code, ignore the message. Never click links in SMS codes.",
      redFlags: ["unsolicited_code", "suspicious_link", "sms_phishing"],
    },
  ];

  for (const ep of educationPages) {
    await prisma.educationPage.create({ data: ep });
    console.log(`   ✓ ${ep.title}`);
  }
  console.log("");

  // ════════════════════════════════════
  // 15. ACTIVITY LOG
  // ════════════════════════════════════
  console.log("📋 Creating activity log...");

  const activityEntries = [
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Dad").id,
      createdAt: daysAgo(15),
    },
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Mom").id,
      createdAt: daysAgo(15),
    },
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Uncle Jim").id,
      createdAt: daysAgo(15),
    },
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Sarah (Sister)").id,
      createdAt: daysAgo(15),
    },
    {
      action: "campaign.created",
      resourceType: "campaign",
      resourceId: campaignCrypto.id,
      createdAt: daysAgo(14),
    },
    {
      action: "campaign.launched",
      resourceType: "campaign",
      resourceId: campaignCrypto.id,
      createdAt: daysAgo(14),
    },
    {
      action: "test.sent",
      resourceType: "campaign",
      resourceId: campaignCrypto.id,
      createdAt: daysAgo(12),
    },
    {
      action: "campaign.completed",
      resourceType: "campaign",
      resourceId: campaignCrypto.id,
      createdAt: daysAgo(8),
    },
    {
      action: "campaign.created",
      resourceType: "campaign",
      resourceId: campaignHoliday.id,
      createdAt: daysAgo(7),
    },
    {
      action: "campaign.launched",
      resourceType: "campaign",
      resourceId: campaignHoliday.id,
      createdAt: daysAgo(7),
    },
    {
      action: "test.sent",
      resourceType: "campaign",
      resourceId: campaignHoliday.id,
      createdAt: daysAgo(5),
    },
    {
      action: "results.viewed",
      resourceType: "campaign",
      resourceId: campaignHoliday.id,
      createdAt: daysAgo(4),
    },
    {
      action: "results.viewed",
      resourceType: "participant",
      resourceId: participant("Dad").id,
      createdAt: daysAgo(3),
    },
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Mike").id,
      createdAt: daysAgo(2),
    },
    {
      action: "participant.added",
      resourceType: "participant",
      resourceId: participant("Lisa").id,
      createdAt: daysAgo(2),
    },
    {
      action: "campaign.created",
      resourceType: "campaign",
      resourceId: campaignDraft.id,
      createdAt: daysAgo(1),
    },
    {
      action: "results.viewed",
      resourceType: "campaign",
      resourceId: campaignHoliday.id,
      createdAt: hoursAgo(2),
    },
  ];

  for (const entry of activityEntries) {
    await prisma.activityLog.create({
      data: { userId: demoUser.id, ...entry },
    });
  }
  console.log(`   ✓ Created ${activityEntries.length} activity log entries\n`);

  // ════════════════════════════════════
  // 16. SUMMARY
  // ════════════════════════════════════
  console.log("✅ Seeding completed successfully!\n");
  console.log("📊 Summary:");
  console.log(`   • Users: 1`);
  console.log(`   • Brands: ${createdBrands.length}`);
  console.log(`   • Groups: ${createdGroups.length}`);
  console.log(`   • Participants: ${createdParticipants.length}`);
  console.log(`   • Brand Bookmarks: ${bookmarks.length}`);
  console.log(`   • Landing Pages: 4`);
  console.log(`   • Email Templates: 9`);
  console.log(`   • SMS Templates: 1`);
  console.log(`   • Test Points: ${testPointConfigs.length * 3}`);
  console.log(`   • Trackable Links: ${linkConfigs.length}`);
  console.log(`   • Campaigns: 3`);
  console.log(`   • Campaign Participants: ${campaignParticipantData.length}`);
  console.log(`   • Test Actions: 10`);
  console.log(`   • Grade Breakdowns: 10`);
  console.log(`   • Credential Submissions: 3`);
  console.log(`   • Participant Stats: ${statsData.length}`);
  console.log(`   • Education Pages: ${educationPages.length}`);
  console.log(`   • Activity Log: ${activityEntries.length}\n`);

  console.log("🎯 Demo Login:");
  console.log(`   Email: ${demoUser.email}`);
  console.log(`   ID: ${demoUser.id}\n`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Error during seeding:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
