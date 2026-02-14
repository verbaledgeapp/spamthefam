"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  PlusIcon,
  PaperAirplaneIcon,
} from "@heroicons/react/24/outline";
import { getParticipants, getParticipantStats } from "./actions";
import {
  getBrandsForTests,
  getTemplatesByBrandAndMedium,
  createTest,
} from "../tests/actions";

type Participant = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  groupId: string;
  groupName: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  pendingTests: number;
  completedTests: number;
  score: number | null;
  createdAt: Date;
  updatedAt: Date;
};

type Stats = {
  totalParticipants: number;
  totalTests: number;
  recentTests: number;
  pendingTests: number;
  sentTests: number;
  openedTests: number;
  clickedTests: number;
  passedTests: number;
  failedTests: number;
};

type Brand = {
  id: string;
  name: string;
  category: string;
  isCustom: boolean;
  templateCount: number;
};

type Template = {
  id: string;
  label: string;
  description: string | null;
  difficulty: string;
  medium: string;
  brandName: string;
  isCustom: boolean;
};

export default function ParticipantsPage() {
  const router = useRouter();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Send Test Modal State
  const [showSendTestModal, setShowSendTestModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] =
    useState<Participant | null>(null);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [actionType, setActionType] = useState<"ON_DEMAND" | "SCHEDULED">(
    "ON_DEMAND",
  );
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  // Data for dropdowns
  const [brands, setBrands] = useState<Brand[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [participantsData, statsData] = await Promise.all([
          getParticipants(),
          getParticipantStats(),
        ]);
        setParticipants(participantsData);
        setStats(statsData);
      } catch (err) {
        console.error("Error fetching participants:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load participants",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch brands when modal opens
  useEffect(() => {
    if (showSendTestModal && brands.length === 0) {
      const fetchBrands = async () => {
        try {
          const brandsData = await getBrandsForTests();
          setBrands(brandsData);
        } catch (err) {
          console.error("Error fetching brands:", err);
        }
      };
      fetchBrands();
    }
  }, [showSendTestModal, brands.length]);

  // Fetch templates when brand is selected
  useEffect(() => {
    if (selectedBrand) {
      const fetchTemplates = async () => {
        try {
          setIsLoadingTemplates(true);
          const templatesData = await getTemplatesByBrandAndMedium(
            selectedBrand,
            "EMAIL",
          );
          setTemplates(templatesData);
          setSelectedTemplate("");
        } catch (err) {
          console.error("Error fetching templates:", err);
          setTemplates([]);
        } finally {
          setIsLoadingTemplates(false);
        }
      };
      fetchTemplates();
    } else {
      setTemplates([]);
      setSelectedTemplate("");
    }
  }, [selectedBrand]);

  const handleOpenSendTestModal = (
    participant: Participant,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation(); // Prevent row click
    setSelectedParticipant(participant);
    setShowSendTestModal(true);
  };

  const handleSendTest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedParticipant) return;

    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("assignmentType", "participant");
      formData.append("participantId", selectedParticipant.id);
      formData.append("templateId", selectedTemplate);
      formData.append("actionType", actionType);

      if (actionType === "SCHEDULED" && scheduledDate && scheduledTime) {
        const scheduledDateTime = `${scheduledDate}T${scheduledTime}:00`;
        formData.append("scheduledFor", scheduledDateTime);
      }

      await createTest(formData);

      // Refresh participants to show updated test counts
      const participantsData = await getParticipants();
      setParticipants(participantsData);

      resetModal();
    } catch (error) {
      // Check if this is a Next.js redirect error
      if (
        error &&
        typeof error === "object" &&
        "digest" in error &&
        typeof error.digest === "string" &&
        error.digest.startsWith("NEXT_REDIRECT")
      ) {
        resetModal();
        throw error;
      }

      console.error("Error sending test:", error);
      setError(error instanceof Error ? error.message : "Failed to send test");
      setIsSubmitting(false);
    }
  };

  const resetModal = () => {
    setSelectedParticipant(null);
    setSelectedBrand("");
    setSelectedTemplate("");
    setActionType("ON_DEMAND");
    setScheduledDate("");
    setScheduledTime("");
    setError(null);
    setShowSendTestModal(false);
  };

  const filteredParticipants = participants.filter(
    (participant) =>
      participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      participant.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      participant.groupName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getScoreBadge = (score: number | null) => {
    if (score === null) {
      return (
        <span className="inline-flex items-center gap-x-1 rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
          <ClockIcon className="size-3" />
          No data
        </span>
      );
    }
    if (score >= 80) {
      return (
        <span className="inline-flex items-center gap-x-1 rounded-md bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-500/20 dark:text-green-300">
          <CheckCircleIcon className="size-3" />
          {score}%
        </span>
      );
    }
    if (score >= 50) {
      return (
        <span className="inline-flex items-center gap-x-1 rounded-md bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300">
          <ClockIcon className="size-3" />
          {score}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-x-1 rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700 dark:bg-red-500/20 dark:text-red-300">
        <XCircleIcon className="size-3" />
        {score}%
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent dark:border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      {/* Stats Cards */}
      {stats && (
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow dark:bg-gray-900 sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Participants
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {stats.totalParticipants}
            </dd>
          </div>

          <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow dark:bg-gray-900 sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
              Total Tests
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {stats.totalTests}
            </dd>
          </div>

          <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow dark:bg-gray-900 sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
              Passed Tests
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-green-600 dark:text-green-400">
              {stats.passedTests}
            </dd>
          </div>

          <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow dark:bg-gray-900 sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
              Failed Tests
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-red-600 dark:text-red-400">
              {stats.failedTests}
            </dd>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-base font-semibold text-gray-900 dark:text-white">
            Participants
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            A list of all participants in your account including their name,
            group, and phishing test scores.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          <Link
            className="flex items-center gap-x-2 rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-500"
            href="/dashboard/participants/new"
          >
            <PlusIcon className="size-5" />
            Add Participant
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-6">
        <input
          type="text"
          placeholder="Search participants..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:placeholder:text-gray-500 dark:focus:ring-indigo-500"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            {filteredParticipants.length === 0 ? (
              <div className="text-center py-12 rounded-lg border-2 border-dashed border-gray-300 dark:border-white/10">
                <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
                  No participants
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {searchQuery
                    ? "No participants match your search."
                    : "Get started by adding a new participant."}
                </p>
                {!searchQuery && (
                  <div className="mt-6">
                    <Link
                      href="/dashboard/participants/new"
                      className="inline-flex items-center gap-x-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                    >
                      <PlusIcon className="size-5" />
                      Add Participant
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <table className="relative min-w-full divide-y divide-gray-300 dark:divide-white/15">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3 dark:text-white"
                    >
                      Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Email
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Tests
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white"
                    >
                      Score
                    </th>
                    <th scope="col" className="py-3.5 pl-3 pr-4 sm:pr-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900">
                  {filteredParticipants.map((participant) => (
                    <tr
                      key={participant.id}
                      className="even:bg-gray-50 dark:even:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                      onClick={() =>
                        router.push(`/dashboard/participants/${participant.id}`)
                      }
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {participant.name}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {participant.email}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          {participant.groupName}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs">
                            {participant.completedTests} /{" "}
                            {participant.totalTests} completed
                          </span>
                          {participant.pendingTests > 0 && (
                            <span className="text-xs text-gray-400">
                              {participant.pendingTests} pending
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        {getScoreBadge(participant.score)}
                      </td>
                      <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-3">
                        <button
                          onClick={(e) =>
                            handleOpenSendTestModal(participant, e)
                          }
                          className="inline-flex items-center gap-x-1.5 text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          <PaperAirplaneIcon className="size-4" />
                          Send Test
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      {filteredParticipants.length > 0 && (
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredParticipants.length} of {participants.length}{" "}
          participant{participants.length !== 1 ? "s" : ""}
        </div>
      )}

      {/* Send Test Modal */}
      {showSendTestModal && selectedParticipant && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
              onClick={resetModal}
            />

            {/* Modal */}
            <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Send Email Test to {selectedParticipant.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {selectedParticipant.email}
                </p>
              </div>

              <form onSubmit={handleSendTest} className="p-6 space-y-6">
                {error && (
                  <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                    <p className="text-sm text-red-800 dark:text-red-200">
                      {error}
                    </p>
                  </div>
                )}

                {/* Brand Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Brand <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => {
                      setSelectedBrand(e.target.value);
                      setSelectedTemplate("");
                    }}
                    required
                    className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                  >
                    <option value="">Select a brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name} ({brand.category}) - {brand.templateCount}{" "}
                        templates
                      </option>
                    ))}
                  </select>
                </div>

                {/* Template Selection */}
                {selectedBrand && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Template <span className="text-red-500">*</span>
                    </label>
                    {isLoadingTemplates ? (
                      <p className="text-sm text-gray-500">
                        Loading templates...
                      </p>
                    ) : templates.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No email templates available for this brand
                      </p>
                    ) : (
                      <select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        required
                        className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                      >
                        <option value="">Select a template</option>
                        {templates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.label} - {template.difficulty}
                            {template.description &&
                              ` - ${template.description}`}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {/* Action Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Send
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="ON_DEMAND"
                        checked={actionType === "ON_DEMAND"}
                        onChange={(e) =>
                          setActionType(e.target.value as "ON_DEMAND")
                        }
                        className="mr-2"
                      />
                      Send Now
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="SCHEDULED"
                        checked={actionType === "SCHEDULED"}
                        onChange={(e) =>
                          setActionType(e.target.value as "SCHEDULED")
                        }
                        className="mr-2"
                      />
                      Schedule
                    </label>
                  </div>
                </div>

                {/* Scheduled Date/Time */}
                {actionType === "SCHEDULED" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        required
                        min={new Date().toISOString().split("T")[0]}
                        className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Time <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        required
                        className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                      />
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={resetModal}
                    className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:ring-0 dark:hover:bg-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedTemplate}
                    className="inline-flex items-center gap-x-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    <PaperAirplaneIcon className="size-4" />
                    {isSubmitting
                      ? actionType === "ON_DEMAND"
                        ? "Sending..."
                        : "Scheduling..."
                      : actionType === "ON_DEMAND"
                        ? "Send Test"
                        : "Schedule Test"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
