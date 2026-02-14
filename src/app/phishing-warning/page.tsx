"use client";

import { useSearchParams } from "next/navigation";
import {
  ShieldExclamationIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

export default function PhishingWarningPage() {
  const searchParams = useSearchParams();
  const brand = searchParams.get("brand") || "Unknown";
  const testId = searchParams.get("test");
  const severity = searchParams.get("severity"); // 'high' if credentials were submitted

  const isHighSeverity = severity === "high";

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        {/* Warning Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div
            className={`px-8 py-6 ${isHighSeverity ? "bg-gradient-to-r from-red-700 to-red-600" : "bg-gradient-to-r from-red-600 to-orange-600"}`}
          >
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                {isHighSeverity ? (
                  <ExclamationTriangleIcon className="h-16 w-16 text-white animate-pulse" />
                ) : (
                  <ShieldExclamationIcon className="h-16 w-16 text-white" />
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {isHighSeverity ? "🚨 CRITICAL: " : "⚠️ "}This Was a Phishing
                  Test
                </h1>
                <p className="text-red-100 mt-1">
                  {isHighSeverity
                    ? "You submitted your credentials to a simulated phishing attack"
                    : "You just clicked on a simulated phishing link"}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-6 space-y-6">
            {/* High Severity Warning */}
            {isHighSeverity && (
              <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-6 border-2 border-red-500">
                <h2 className="text-xl font-bold text-red-900 dark:text-red-200 mb-3 flex items-center gap-2">
                  <ExclamationTriangleIcon className="h-6 w-6" />
                  Critical Security Mistake
                </h2>
                <p className="text-red-800 dark:text-red-300 font-semibold mb-3">
                  You entered your username and password into a fake website!
                </p>
                <p className="text-red-700 dark:text-red-300">
                  In a real attack, the criminals would now have complete access
                  to your account. They could steal your data, send emails as
                  you, access your files, or even lock you out of your own
                  account.
                </p>
              </div>
            )}

            {/* What Happened */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                What Just Happened?
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                You received a simulated phishing email that appeared to be from{" "}
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {brand}
                </span>
                .{" "}
                {isHighSeverity
                  ? "You clicked the link AND entered your credentials into a fake login page."
                  : "When you clicked the link, we recorded this action as part of your security awareness training."}
              </p>
            </div>

            {/* Why This Matters */}
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-6 border border-orange-200 dark:border-orange-800">
              <h3 className="text-lg font-semibold text-orange-900 dark:text-orange-200 mb-3">
                Why This Matters
              </h3>
              <p className="text-orange-800 dark:text-orange-300 mb-4">
                In a real phishing attack,{" "}
                {isHighSeverity
                  ? "submitting your credentials"
                  : "clicking this link"}{" "}
                could have:
              </p>
              <ul className="space-y-2 text-orange-800 dark:text-orange-300">
                {isHighSeverity ? (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>
                        <strong>
                          Given attackers your username and password
                        </strong>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>
                        Allowed them to access all your accounts (email, files,
                        banking)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>
                        Enabled them to impersonate you and attack your contacts
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>Led to identity theft and financial fraud</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>
                        Stolen your login credentials or personal information
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>Installed malware on your device</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>Compromised your accounts and sensitive data</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span>Put your organization at risk</span>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* How to Spot Phishing */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                How to Spot Phishing Emails
              </h3>
              <div className="grid gap-3">
                <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      Check the sender's email address
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Hover over the sender name to see the actual email address
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      Look for urgent or threatening language
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Phishers create urgency to make you act without thinking
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      Hover over links before clicking
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      The actual URL may be different from the display text
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      Watch for spelling and grammar errors
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Legitimate companies usually have polished communications
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-200">
                      When in doubt, go directly to the website
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Don't click links in suspicious emails - type the URL
                      yourself
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-3">
                What Should You Do Now?
              </h3>
              <ul className="space-y-2 text-blue-800 dark:text-blue-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>
                    Review the email carefully to understand the warning signs
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>
                    Use this as a learning experience for future emails
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>
                    If you're unsure about any email, report it to your IT team
                  </span>
                </li>
              </ul>
            </div>

            {/* Test ID (if available) */}
            {testId && (
              <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Test ID: {testId}
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 dark:bg-gray-900 px-8 py-6 flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              This was a simulated phishing test. No real data was compromised.
            </p>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Close
            </Link>
          </div>
        </div>

        {/* Additional Resources */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Want to learn more about cybersecurity?{" "}
            <Link
              href="/phishing-awareness"
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              Visit our Security Awareness Center
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
