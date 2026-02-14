"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import {
  getTests,
  getTestStats,
  getBrandsForTests,
  getTemplatesByBrandAndMedium,
  getParticipantsForSelect,
  getGroupsForSelect,
  createTest,
} from "./actions";

type Test = {
  id: string;
  status: string;
  participantId: string;
  participantName: string;
  participantEmail: string;
  groupId: string | null;
  groupName: string;
  templateId: string;
  templateLabel: string;
  templateMedium: string;
  brandId: string | null;
  brandName: string | null;
  brandCategory: string | null;
  sentAt: Date | null;
  openedAt: Date | null;
  scheduledFor: Date | null;
  createdAt: Date;
};

type Stats = {
  totalTests: number;
  pendingTests: number;
  sentTests: number;
  openedTests: number;
  clickedTests: number;
  passedTests: number;
  failedTests: number;
  recentTests: number;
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

type Participant = {
  id: string;
  name: string;
  email: string;
  groupName: string;
};

type Group = {
  id: string;
  name: string;
  participantCount: number;
};

export default function TestsPage() {
  const router = useRouter();
  const [tests, setTests] = useState<Test[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Create test modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [assignmentType, setAssignmentType] = useState<"participant" | "group">(
    "participant",
  );
  const [selectedParticipant, setSelectedParticipant] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedMedium, setSelectedMedium] = useState<"EMAIL" | "SMS" | "">(
    "",
  );
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [actionType, setActionType] = useState<"ON_DEMAND" | "SCHEDULED">(
    "ON_DEMAND",
  );
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  // Data for dropdowns
  const [brands, setBrands] = useState<Brand[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);

  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [testsData, statsData] = await Promise.all([
          getTests(),
          getTestStats(),
        ]);
        setTests(testsData);
        setStats(statsData);
      } catch (err) {
        console.error("Error fetching tests:", err);
        setError(err instanceof Error ? err.message : "Failed to load tests");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch brands when modal opens
  useEffect(() => {
    if (showCreateModal && brands.length === 0) {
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
  }, [showCreateModal, brands.length]);

  // Fetch participants/groups when modal opens
  useEffect(() => {
    if (showCreateModal && participants.length === 0) {
      const fetchData = async () => {
        try {
          const [participantsData, groupsData] = await Promise.all([
            getParticipantsForSelect(),
            getGroupsForSelect(),
          ]);
          setParticipants(participantsData);
          setGroups(groupsData);
        } catch (err) {
          console.error("Error fetching participants/groups:", err);
        }
      };
      fetchData();
    }
  }, [showCreateModal, participants.length]);

  // Fetch templates when brand and medium are selected
  useEffect(() => {
    if (selectedBrand && selectedMedium) {
      const fetchTemplates = async () => {
        try {
          setIsLoadingTemplates(true);
          const templatesData = await getTemplatesByBrandAndMedium(
            selectedBrand,
            selectedMedium,
          );
          setTemplates(templatesData);
          setSelectedTemplate(""); // Reset template selection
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
  }, [selectedBrand, selectedMedium]);

  const handleCreateTest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("assignmentType", assignmentType);
      formData.append("templateId", selectedTemplate);
      formData.append("actionType", actionType);

      if (assignmentType === "participant") {
        formData.append("participantId", selectedParticipant);
      } else {
        formData.append("groupId", selectedGroup);
      }

      if (actionType === "SCHEDULED" && scheduledDate && scheduledTime) {
        const scheduledDateTime = `${scheduledDate}T${scheduledTime}:00`;
        formData.append("scheduledFor", scheduledDateTime);
      }

      // Server action will handle errors and redirect
      await createTest(formData);

      // If we get here, the action succeeded without redirect
      // This shouldn't normally happen since createTest redirects
      // but just in case, close the modal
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
        // Success! Close modal before redirect propagates
        resetModal();
        throw error;
      }

      // Real error - show it to user
      console.error("Error creating test:", error);
      setError(
        error instanceof Error ? error.message : "Failed to create test",
      );
      setIsSubmitting(false);
    }
  };

  const resetModal = () => {
    setAssignmentType("participant");
    setSelectedParticipant("");
    setSelectedGroup("");
    setSelectedBrand("");
    setSelectedMedium("");
    setSelectedTemplate("");
    setActionType("ON_DEMAND");
    setScheduledDate("");
    setScheduledTime("");
    setError(null);
    setShowCreateModal(false);
  };

  // Filter tests based on search
  const filteredTests = tests.filter(
    (test) =>
      test.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.participantEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.groupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.brandName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.templateLabel.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { color: string; icon: any; label: string }> =
      {
        PENDING: {
          color:
            "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
          icon: ClockIcon,
          label: "Pending",
        },
        SENT: {
          color:
            "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
          icon: CheckCircleIcon,
          label: "Sent",
        },
        DELIVERED: {
          color:
            "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
          icon: CheckCircleIcon,
          label: "Delivered",
        },
        COMPLETED: {
          color:
            "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
          icon: CheckCircleIcon,
          label: "Completed",
        },
        CANCELLED: {
          color: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
          icon: XCircleIcon,
          label: "Cancelled",
        },
      };

    const badge = badges[status] || badges.PENDING;
    const Icon = badge.icon;

    return (
      <span
        className={`inline-flex items-center gap-x-1 rounded-md px-2 py-1 text-xs font-medium ${badge.color}`}
      >
        <Icon className="size-3" />
        {badge.label}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"></div>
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
              Total Tests
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {stats.totalTests}
            </dd>
          </div>

          <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow dark:bg-gray-900 sm:p-6">
            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
              Sent Tests
            </dt>
            <dd className="mt-1 text-3xl font-semibold tracking-tight text-blue-600 dark:text-blue-400">
              {stats.sentTests}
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
            Phishing Tests
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            Manage and monitor phishing simulation tests for your participants
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-x-2 rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <PlusIcon className="size-5" />
            New Test
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-6">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="size-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search tests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Tests Table */}
      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            {filteredTests.length === 0 ? (
              <div className="text-center py-12 rounded-lg border-2 border-dashed border-gray-300 dark:border-white/10">
                <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
                  No tests
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {searchQuery
                    ? "No tests match your search."
                    : "Get started by creating a new test."}
                </p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-300 dark:divide-white/15">
                <thead>
                  <tr>
                    <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-3">
                      Participant
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Group
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Brand
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Template
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Medium
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Status
                    </th>
                    <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900">
                  {filteredTests.map((test) => (
                    <tr
                      key={test.id}
                      className="even:bg-gray-50 dark:even:bg-gray-800/50"
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {test.participantName}
                        </div>
                        <div className="text-gray-500 dark:text-gray-400">
                          {test.participantEmail}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          {test.groupName}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {test.brandName || "N/A"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {test.templateLabel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        <span className="inline-flex items-center rounded-md bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                          {test.templateMedium}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm">
                        {getStatusBadge(test.status)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {new Date(test.createdAt).toLocaleDateString()}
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
      {filteredTests.length > 0 && (
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredTests.length} of {tests.length} test
          {tests.length !== 1 ? "s" : ""}
        </div>
      )}

      {/* Create Test Modal */}
      {showCreateModal && (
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
                  Create New Test
                </h2>
              </div>

              <form onSubmit={handleCreateTest} className="p-6 space-y-6">
                {error && (
                  <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                    <p className="text-sm text-red-800 dark:text-red-200">
                      {error}
                    </p>
                  </div>
                )}

                {/* Assignment Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Assign to
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="participant"
                        checked={assignmentType === "participant"}
                        onChange={(e) =>
                          setAssignmentType(e.target.value as "participant")
                        }
                        className="mr-2"
                      />
                      Individual Participant
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="group"
                        checked={assignmentType === "group"}
                        onChange={(e) =>
                          setAssignmentType(e.target.value as "group")
                        }
                        className="mr-2"
                      />
                      Group
                    </label>
                  </div>
                </div>

                {/* Participant/Group Selection */}
                {assignmentType === "participant" ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Participant <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedParticipant}
                      onChange={(e) => setSelectedParticipant(e.target.value)}
                      required
                      className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                    >
                      <option value="">Select a participant</option>
                      {participants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.email}) - {p.groupName}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Group <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedGroup}
                      onChange={(e) => setSelectedGroup(e.target.value)}
                      required
                      className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm dark:bg-white/5 dark:text-white dark:ring-white/10"
                    >
                      <option value="">Select a group</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.participantCount} participants)
                        </option>
                      ))}
                    </select>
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
                      setSelectedMedium("");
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

                {/* Medium Selection */}
                {selectedBrand && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Medium <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="EMAIL"
                          checked={selectedMedium === "EMAIL"}
                          onChange={(e) =>
                            setSelectedMedium(e.target.value as "EMAIL")
                          }
                          className="mr-2"
                        />
                        Email
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="SMS"
                          checked={selectedMedium === "SMS"}
                          onChange={(e) =>
                            setSelectedMedium(e.target.value as "SMS")
                          }
                          className="mr-2"
                        />
                        SMS
                      </label>
                    </div>
                  </div>
                )}

                {/* Template Selection */}
                {selectedBrand && selectedMedium && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Template <span className="text-red-500">*</span>
                    </label>
                    {isLoadingTemplates ? (
                      <p className="text-sm text-gray-500">
                        Loading templates...
                      </p>
                    ) : templates.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No templates available for this brand and medium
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
                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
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
