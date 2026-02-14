"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  PaperAirplaneIcon,
  TrashIcon,
  PencilIcon,
  ChartBarIcon,
  EnvelopeIcon,
  PhoneIcon,
  UserGroupIcon,
  CalendarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  CursorArrowRippleIcon,
} from "@heroicons/react/24/outline";
import {
  getParticipantDetail,
  getAvailableTemplatesForParticipant,
  sendTestToParticipant,
  deleteTestAction,
  markTestAsSent,
} from "../actions";

type ParticipantDetail = Awaited<ReturnType<typeof getParticipantDetail>>;
type Template = Awaited<
  ReturnType<typeof getAvailableTemplatesForParticipant>
>[number];

export default function ParticipantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);
  const [participant, setParticipant] = useState<ParticipantDetail | null>(
    null,
  );
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSendTestModal, setShowSendTestModal] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadParticipant();
  }, [id]);

  const loadParticipant = async () => {
    try {
      setIsLoading(true);
      const data = await getParticipantDetail(id);
      setParticipant(data);
    } catch (err) {
      console.error("Error loading participant:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load participant",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const data = await getAvailableTemplatesForParticipant(id);
      setTemplates(data);
    } catch (err) {
      console.error("Error loading templates:", err);
    }
  };

  const handleSendTest = async () => {
    if (!selectedTemplateId) return;

    try {
      setIsSending(true);
      await sendTestToParticipant(id, selectedTemplateId);
      setShowSendTestModal(false);
      setSelectedTemplateId(null);
      await loadParticipant(); // Reload to show new test
    } catch (err) {
      console.error("Error sending test:", err);
      alert(err instanceof Error ? err.message : "Failed to send test");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteTest = async (testActionId: string) => {
    if (!confirm("Are you sure you want to delete this test?")) return;

    try {
      await deleteTestAction(id, testActionId);
      await loadParticipant();
    } catch (err) {
      console.error("Error deleting test:", err);
      alert(err instanceof Error ? err.message : "Failed to delete test");
    }
  };

  const handleMarkAsSent = async (testActionId: string) => {
    try {
      await markTestAsSent(id, testActionId);
      await loadParticipant();
    } catch (err) {
      console.error("Error marking test as sent:", err);
      alert(err instanceof Error ? err.message : "Failed to update test");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"></div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Loading participant...
          </p>
        </div>
      </div>
    );
  }

  if (error || !participant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <XCircleIcon className="mx-auto h-12 w-12 text-red-500" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
            {error || "Participant not found"}
          </h3>
          <Link
            href="/dashboard/participants"
            className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-500"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to participants
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      SENT: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      DELIVERED:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
      COMPLETED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      CANCELLED:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
    };

    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status as keyof typeof styles] || styles.PENDING}`}
      >
        {status}
      </span>
    );
  };

  const getMediumIcon = (medium: string) => {
    switch (medium) {
      case "EMAIL":
        return <EnvelopeIcon className="h-4 w-4" />;
      case "SMS":
        return <PhoneIcon className="h-4 w-4" />;
      default:
        return <EnvelopeIcon className="h-4 w-4" />;
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard/participants"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to participants
          </Link>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {participant.name}
              </h1>
              <div className="mt-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <EnvelopeIcon className="h-4 w-4" />
                  {participant.email}
                </span>
                {participant.phone && (
                  <span className="flex items-center gap-1">
                    <PhoneIcon className="h-4 w-4" />
                    {participant.phone}
                  </span>
                )}
                {participant.groupName && (
                  <span className="flex items-center gap-1">
                    <UserGroupIcon className="h-4 w-4" />
                    {participant.groupName}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/dashboard/participants/${participant.id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-700"
              >
                <PencilIcon className="h-4 w-4" />
                Edit
              </Link>
              <button
                onClick={() => {
                  setShowSendTestModal(true);
                  loadTemplates();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
              >
                <PaperAirplaneIcon className="h-4 w-4" />
                Send Test
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Tests
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {participant.stats.totalTests}
                </p>
              </div>
              <ChartBarIcon className="h-8 w-8 text-gray-400" />
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Click Rate
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {participant.stats.clickRate}%
                </p>
              </div>
              <CursorArrowRippleIcon className="h-8 w-8 text-red-400" />
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {participant.stats.completedTests} of{" "}
              {participant.stats.totalTests} clicked
            </p>
          </div>

          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Open Rate
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {participant.stats.openRate}%
                </p>
              </div>
              <EyeIcon className="h-8 w-8 text-blue-400" />
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Score
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {participant.stats.totalScore}
                </p>
              </div>
              <ChartBarIcon className="h-8 w-8 text-indigo-400" />
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Lower is better
            </p>
          </div>
        </div>

        {/* Test History */}
        <div className="rounded-lg bg-white shadow dark:bg-gray-800">
          <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Test History
            </h2>
          </div>

          {participant.testActions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <PaperAirplaneIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                No tests yet
              </h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Send your first phishing test to this participant
              </p>
              <button
                onClick={() => {
                  setShowSendTestModal(true);
                  loadTemplates();
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
              >
                <PaperAirplaneIcon className="h-4 w-4" />
                Send Test
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Brand / Template
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Medium
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Sent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Result
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {participant.testActions.map((test) => (
                    <tr
                      key={test.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {test.brandName}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {test.templateDescription}
                          </span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {test.brandCategory}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          {getMediumIcon(test.medium)}
                          {test.medium}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(test.status)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(test.sentAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {test.hasOpened && (
                            <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                              <EyeIcon className="h-3 w-3" />
                              Opened
                            </span>
                          )}
                          {test.hasClicked && (
                            <span className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                              <CursorArrowRippleIcon className="h-3 w-3" />
                              Clicked
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {test.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => handleMarkAsSent(test.id)}
                                className="text-xs text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                              >
                                Mark Sent
                              </button>
                              <button
                                onClick={() => handleDeleteTest(test.id)}
                                className="text-xs text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Send Test Modal */}
      {showSendTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl dark:bg-gray-800">
            <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Send Phishing Test
              </h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Select a template to send to {participant.name}
              </p>
            </div>

            <div className="max-h-96 overflow-y-auto px-6 py-4">
              <div className="space-y-2">
                {templates.map((template) => (
                  <label
                    key={template.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                      selectedTemplateId === template.id
                        ? "border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-900/20"
                        : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      value={template.id}
                      checked={selectedTemplateId === template.id}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="mt-1 h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {template.brandName}
                        </span>
                        <div className="flex items-center gap-2">
                          {getMediumIcon(template.medium)}
                          <span className="text-xs text-gray-500">
                            {template.medium}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {template.description || "No description"}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {template.brandCategory}
                        </span>
                        {template.difficulty && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            • Difficulty: {template.difficulty}/10
                          </span>
                        )}
                        {template.hasBeenUsed && (
                          <span className="text-xs text-amber-600 dark:text-amber-400">
                            • Already used
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                onClick={() => {
                  setShowSendTestModal(false);
                  setSelectedTemplateId(null);
                }}
                className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:ring-gray-600 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleSendTest}
                disabled={!selectedTemplateId || isSending}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSending ? "Sending..." : "Send Test"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
