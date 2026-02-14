"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheckIcon,
  UserPlusIcon,
  UserGroupIcon,
  ChartBarIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  LightBulbIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { selfSignup, referFriend, getPublicStats } from "./actions";

type Stats = {
  totalParticipants: number;
  totalTests: number;
  clickRate: number;
};

export default function PhishingAwarenessPage() {
  const [activeTab, setActiveTab] = useState<"learn" | "signup" | "refer">(
    "learn",
  );
  const [stats, setStats] = useState<Stats>({
    totalParticipants: 0,
    totalTests: 0,
    clickRate: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getPublicStats();
      setStats(data);
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleSelfSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await selfSignup(formData);
      setSuccessMessage(result.message);
      e.currentTarget.reset();
      loadStats(); // Refresh stats
    } catch (error) {
      console.error("Signup error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to sign up",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReferFriend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await referFriend(formData);
      setSuccessMessage(result.message);
      e.currentTarget.reset();
      loadStats(); // Refresh stats
    } catch (error) {
      console.error("Referral error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to refer friend",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <ShieldCheckIcon className="mx-auto h-20 w-20 text-white" />
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Phishing Awareness Center
          </h1>
          <p className="mt-4 text-xl text-indigo-100">
            Learn to identify and protect yourself from phishing attacks
          </p>

          {/* Stats */}
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <p className="text-3xl font-bold text-white">
                {stats.totalParticipants.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-indigo-100">People Learning</p>
            </div>
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <p className="text-3xl font-bold text-white">
                {stats.totalTests.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-indigo-100">Tests Completed</p>
            </div>
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <p className="text-3xl font-bold text-white">
                {stats.clickRate}%
              </p>
              <p className="mt-1 text-sm text-indigo-100">Fall for Phishing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Tab Navigation */}
        <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab("learn")}
              className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                activeTab === "learn"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              <LightBulbIcon className="mr-2 inline-block h-5 w-5" />
              Learn About Phishing
            </button>
            <button
              onClick={() => setActiveTab("signup")}
              className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                activeTab === "signup"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              <UserPlusIcon className="mr-2 inline-block h-5 w-5" />
              Test Yourself
            </button>
            <button
              onClick={() => setActiveTab("refer")}
              className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                activeTab === "refer"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              <UserGroupIcon className="mr-2 inline-block h-5 w-5" />
              Test a Friend
            </button>
          </nav>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
            <div className="flex">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
              <p className="ml-3 text-sm text-green-800 dark:text-green-200">
                {successMessage}
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <p className="ml-3 text-sm text-red-800 dark:text-red-200">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === "learn" && (
          <div className="space-y-8">
            {/* What is Phishing */}
            <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                What is Phishing?
              </h2>
              <p className="mt-4 text-gray-600 dark:text-gray-300">
                Phishing is a type of cyber attack where criminals impersonate
                legitimate organizations to trick you into revealing sensitive
                information like passwords, credit card numbers, or personal
                data.
              </p>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
                  <ExclamationTriangleIcon className="h-8 w-8 text-red-600 dark:text-red-400" />
                  <h3 className="mt-4 font-semibold text-red-900 dark:text-red-200">
                    Common Tactics
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-red-800 dark:text-red-300">
                    <li>• Urgent or threatening language</li>
                    <li>• Fake sender addresses</li>
                    <li>• Suspicious links and attachments</li>
                    <li>• Too-good-to-be-true offers</li>
                    <li>• Requests for sensitive information</li>
                  </ul>
                </div>
                <div className="rounded-lg bg-green-50 p-6 dark:bg-green-900/20">
                  <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                  <h3 className="mt-4 font-semibold text-green-900 dark:text-green-200">
                    How to Protect Yourself
                  </h3>
                  <ul className="mt-2 space-y-2 text-sm text-green-800 dark:text-green-300">
                    <li>• Verify sender email addresses</li>
                    <li>• Hover over links before clicking</li>
                    <li>• Don't share passwords via email</li>
                    <li>• Enable two-factor authentication</li>
                    <li>• Report suspicious emails</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Real-World Examples */}
            <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Real-World Examples
              </h2>
              <div className="space-y-6">
                {/* Example 1 */}
                <div className="border-l-4 border-red-500 bg-gray-50 p-4 dark:bg-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    📧 "Your account has been compromised!"
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    Urgent emails claiming your account is at risk and asking
                    you to "verify" by clicking a link. The link leads to a fake
                    website designed to steal your credentials.
                  </p>
                </div>

                {/* Example 2 */}
                <div className="border-l-4 border-red-500 bg-gray-50 p-4 dark:bg-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    💳 "Confirm your payment information"
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    Fake invoices or payment confirmations from companies like
                    PayPal, Amazon, or your bank, asking you to update your
                    payment details.
                  </p>
                </div>

                {/* Example 3 */}
                <div className="border-l-4 border-red-500 bg-gray-50 p-4 dark:bg-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    🎁 "You've won a prize!"
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    Emails claiming you've won a lottery, gift card, or prize
                    that requires you to provide personal information or pay a
                    fee to claim.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center text-white">
              <h3 className="text-2xl font-bold">Ready to Test Your Skills?</h3>
              <p className="mt-2 text-indigo-100">
                Sign up to receive realistic phishing simulations and improve
                your awareness
              </p>
              <button
                onClick={() => setActiveTab("signup")}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-600 shadow-sm hover:bg-indigo-50"
              >
                Get Started
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === "signup" && (
          <div className="mx-auto max-w-2xl">
            <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
              <div className="text-center">
                <UserPlusIcon className="mx-auto h-12 w-12 text-indigo-600 dark:text-indigo-400" />
                <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                  Test Yourself
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Sign up to receive realistic phishing simulations and learn to
                  spot threats
                </p>
              </div>

              <form onSubmit={handleSelfSignup} className="mt-8 space-y-6">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Your Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="consent"
                    name="consent"
                    value="true"
                    required
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 dark:border-gray-600"
                  />
                  <label
                    htmlFor="consent"
                    className="ml-3 text-sm text-gray-600 dark:text-gray-400"
                  >
                    I understand that I will receive simulated phishing emails
                    as part of my security awareness training. These are
                    educational and safe.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Signing Up..." : "Sign Up for Free"}
                </button>

                <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                  Your information is safe and will only be used for phishing
                  awareness training.
                </p>
              </form>
            </div>
          </div>
        )}

        {activeTab === "refer" && (
          <div className="mx-auto max-w-2xl">
            <div className="rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
              <div className="text-center">
                <UserGroupIcon className="mx-auto h-12 w-12 text-indigo-600 dark:text-indigo-400" />
                <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                  Help a Friend Stay Safe
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Refer a friend or family member to receive phishing awareness
                  training
                </p>
              </div>

              <form onSubmit={handleReferFriend} className="mt-8 space-y-6">
                <div className="rounded-lg bg-indigo-50 p-4 dark:bg-indigo-900/20">
                  <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
                    Your Information
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="yourName"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Your Name *
                      </label>
                      <input
                        type="text"
                        id="yourName"
                        name="yourName"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="yourEmail"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Your Email *
                      </label>
                      <input
                        type="email"
                        id="yourEmail"
                        name="yourEmail"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-900/20">
                  <h3 className="text-sm font-semibold text-purple-900 dark:text-purple-200">
                    Friend's Information
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="friendName"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Friend's Name *
                      </label>
                      <input
                        type="text"
                        id="friendName"
                        name="friendName"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                        placeholder="Jane Smith"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="friendEmail"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Friend's Email *
                      </label>
                      <input
                        type="email"
                        id="friendEmail"
                        name="friendEmail"
                        required
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                        placeholder="jane@example.com"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="friendPhone"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Friend's Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        id="friendPhone"
                        name="friendPhone"
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Personal Message (Optional)
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white sm:text-sm"
                    placeholder="Hey! I thought you'd be interested in this phishing awareness training..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Sending Referral..." : "Refer Friend"}
                </button>

                <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                  Your friend will receive an email explaining that you've
                  signed them up for phishing awareness training.
                </p>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
