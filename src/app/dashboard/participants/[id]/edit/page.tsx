"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import {
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  ChatBubbleLeftIcon,
  PhoneIcon,
  TrashIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import {
  getParticipant,
  updateParticipant,
  deleteParticipant,
  addTestAction,
  removeTestAction,
  updateTestActionStatus,
  getGroups,
  getBrands,
  getTemplates,
} from "../../actions";

type Participant = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  groupId: string;
  groupName: string;
  createdAt: Date;
  updatedAt: Date;
  testActions: Array<{
    id: string;
    status: string;
    templateId: string;
    templateLabel: string;
    templateMedium: string;
    brandId: string | null;
    brandName: string | null;
    brandCategory: string | null;
    sentAt: Date | null;
    openedAt: Date | null;
    createdAt: Date;
  }>;
  totalTests: number;
};

type Group = {
  id: string;
  name: string;
  memberCount: number;
};

type Brand = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  isCustom: boolean;
  availableMediums: string[];
  templateCount: number;
};

type Template = {
  id: string;
  label: string;
  description: string | null;
  medium: string;
  brandId: string | null;
  brandName: string | null;
  brandCategory: string | null;
  difficulty: number | null;
  isCustom: boolean;
};

const mediums = [
  { value: "EMAIL", label: "Email", icon: EnvelopeIcon },
  { value: "SMS", label: "SMS", icon: DevicePhoneMobileIcon },
  { value: "WHATSAPP", label: "WhatsApp", icon: ChatBubbleLeftIcon },
  { value: "PHONE", label: "Phone Call", icon: PhoneIcon },
];

const statusOptions = [
  { value: "PENDING", label: "Pending", color: "gray" },
  { value: "SENT", label: "Sent", color: "blue" },
  { value: "OPENED", label: "Opened", color: "yellow" },
  { value: "CLICKED", label: "Clicked", color: "orange" },
  { value: "PASSED", label: "Passed", color: "green" },
  { value: "FAILED", label: "Failed", color: "red" },
];

export default function ParticipantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const participantId = params.id as string;

  const [participant, setParticipant] = useState<Participant | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Add test modal state
  const [isAddingTest, setIsAddingTest] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedMedium, setSelectedMedium] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    groupId: "",
  });

  // Fetch participant data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [participantData, groupsData, brandsData, templatesData] =
          await Promise.all([
            getParticipant(participantId),
            getGroups(),
            getBrands(),
            getTemplates(),
          ]);

        setParticipant(participantData);
        setGroups(groupsData);
        setBrands(brandsData);
        setTemplates(templatesData);

        setFormData({
          name: participantData.name,
          email: participantData.email,
          phone: participantData.phone || "",
          groupId: participantData.groupId,
        });
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [participantId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSaving(true);

    try {
      const formDataToSubmit = new FormData();
      formDataToSubmit.append("name", formData.name);
      formDataToSubmit.append("email", formData.email);
      formDataToSubmit.append("phone", formData.phone);
      formDataToSubmit.append("groupId", formData.groupId);

      await updateParticipant(participantId, formDataToSubmit);
      setSuccessMessage("Participant updated successfully!");

      // Refresh participant data
      const updatedParticipant = await getParticipant(participantId);
      setParticipant(updatedParticipant);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this participant? This action cannot be undone.",
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteParticipant(participantId);
      // Redirect happens in the action
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
      setIsDeleting(false);
    }
  };

  const handleAddTest = async () => {
    if (!selectedTemplate) {
      setError("Please select a template");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("templateId", selectedTemplate);

      await addTestAction(participantId, formData);

      // Refresh participant data
      const updatedParticipant = await getParticipant(participantId);
      setParticipant(updatedParticipant);

      // Reset form
      setIsAddingTest(false);
      setSelectedBrand("");
      setSelectedMedium("");
      setSelectedTemplate("");
      setSuccessMessage("Test added successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add test");
    }
  };

  const handleRemoveTest = async (testActionId: string) => {
    if (!confirm("Are you sure you want to remove this test?")) {
      return;
    }

    try {
      await removeTestAction(participantId, testActionId);

      // Refresh participant data
      const updatedParticipant = await getParticipant(participantId);
      setParticipant(updatedParticipant);
      setSuccessMessage("Test removed successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove test");
    }
  };

  const handleStatusChange = async (testActionId: string, status: string) => {
    try {
      await updateTestActionStatus(participantId, testActionId, status);

      // Refresh participant data
      const updatedParticipant = await getParticipant(participantId);
      setParticipant(updatedParticipant);
      setSuccessMessage("Status updated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  // Filter templates based on brand and medium
  const filteredTemplates = templates.filter((t) => {
    if (selectedBrand && t.brandId !== selectedBrand) return false;
    if (selectedMedium && t.medium !== selectedMedium) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find((s) => s.value === status);
    return statusOption?.color || "gray";
  };

  const getMediumIcon = (medium: string) => {
    const mediumOption = mediums.find((m) => m.value === medium);
    return mediumOption?.icon;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"></div>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Participant not found
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard/participants")}
            className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 mb-4"
          >
            ← Back to Participants
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Manage Participant
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Update participant information and manage their tests.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
            <p className="text-sm text-green-800 dark:text-green-200">
              {successMessage}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-12">
            {/* Personal Information */}
            <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
              <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                Personal Information
              </h2>
              <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                Update the participant&apos;s contact information.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                {/* Name */}
                <div className="sm:col-span-4">
                  <label
                    htmlFor="name"
                    className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                  >
                    Full Name
                  </label>
                  <div className="mt-2">
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="sm:col-span-4">
                  <label
                    htmlFor="email"
                    className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                  >
                    Email address
                  </label>
                  <div className="mt-2">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="sm:col-span-4">
                  <label
                    htmlFor="phone"
                    className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                  >
                    Phone number
                  </label>
                  <div className="mt-2">
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                    />
                  </div>
                </div>

                {/* Group */}
                <div className="sm:col-span-3">
                  <label
                    htmlFor="group"
                    className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                  >
                    Group
                  </label>
                  <div className="mt-2 grid grid-cols-1">
                    <select
                      id="group"
                      name="group"
                      value={formData.groupId || ""} // Convert null to empty string
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          groupId: e.target.value || null, // Convert empty string back to null
                        })
                      }
                      className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pl-3 pr-8 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-indigo-500"
                    >
                      <option value="">No Group</option>
                      {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tests Management */}
            <div className="border-b border-gray-900/10 pb-12 dark:border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Assigned Tests
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Manage phishing simulation tests for this participant.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingTest(true)}
                  className="inline-flex items-center gap-x-1.5 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <PlusIcon className="size-4" />
                  Add Test
                </button>
              </div>

              {/* Add Test Modal */}
              {isAddingTest && (
                <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-white/5">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">
                    Add New Test
                  </h3>
                  <div className="space-y-4">
                    {/* Brand Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Brand
                      </label>
                      <select
                        value={selectedBrand}
                        onChange={(e) => setSelectedBrand(e.target.value)}
                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-indigo-500"
                      >
                        <option value="">All Brands</option>
                        {brands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Medium Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Medium
                      </label>
                      <select
                        value={selectedMedium}
                        onChange={(e) => setSelectedMedium(e.target.value)}
                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-indigo-500"
                      >
                        <option value="">All Mediums</option>
                        {mediums.map((medium) => (
                          <option key={medium.value} value={medium.value}>
                            {medium.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Template Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Template
                      </label>
                      <select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus:outline-indigo-500"
                      >
                        <option value="">Select a template...</option>
                        {filteredTemplates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.brandName
                              ? `${template.brandName} - `
                              : ""}
                            {template.label} ({template.medium})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddTest}
                        className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                      >
                        Add Test
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingTest(false);
                          setSelectedBrand("");
                          setSelectedMedium("");
                          setSelectedTemplate("");
                        }}
                        className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:ring-0 dark:hover:bg-white/20"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Test List */}
              <div className="mt-6 space-y-4">
                {participant.testActions.length === 0 ? (
                  <div className="text-center py-8 rounded-lg border-2 border-dashed border-gray-300 dark:border-white/10">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No tests assigned yet. Click &quot;Add Test&quot; to get
                      started.
                    </p>
                  </div>
                ) : (
                  participant.testActions.map((test) => {
                    const Icon = getMediumIcon(test.templateMedium);
                    const statusColor = getStatusColor(test.status);

                    return (
                      <div
                        key={test.id}
                        className="rounded-lg border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-gray-900"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {Icon && (
                                <Icon className="size-5 text-gray-400" />
                              )}
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {test.brandName ? `${test.brandName} - ` : ""}
                                {test.templateLabel}
                              </h3>
                              <span
                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                                  statusColor === "gray"
                                    ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                    : statusColor === "blue"
                                      ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                                      : statusColor === "yellow"
                                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300"
                                        : statusColor === "orange"
                                          ? "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300"
                                          : statusColor === "green"
                                            ? "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300"
                                            : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                                }`}
                              >
                                {test.status}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              Medium: {test.templateMedium}
                              {test.brandCategory &&
                                ` • Category: ${test.brandCategory}`}
                            </p>
                            <div className="mt-2 flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                              <span>
                                Created:{" "}
                                {new Date(test.createdAt).toLocaleDateString()}
                              </span>
                              {test.sentAt && (
                                <span>
                                  Sent:{" "}
                                  {new Date(test.sentAt).toLocaleDateString()}
                                </span>
                              )}
                              {test.openedAt && (
                                <span>
                                  Opened:{" "}
                                  {new Date(test.openedAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 ml-4">
                            <select
                              value={test.status}
                              onChange={(e) =>
                                handleStatusChange(test.id, e.target.value)
                              }
                              className="rounded-md bg-white px-2 py-1 text-xs text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/5 dark:text-white dark:ring-white/10"
                            >
                              {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleRemoveTest(test.id)}
                              className="rounded-md p-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                            >
                              <TrashIcon className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-between gap-x-6">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-red-500 dark:hover:bg-red-400"
            >
              {isDeleting ? "Deleting..." : "Delete Participant"}
            </button>
            <div className="flex gap-x-3">
              <button
                type="button"
                onClick={() => router.push("/dashboard/participants")}
                className="text-sm/6 font-semibold text-gray-900 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:shadow-none dark:focus-visible:outline-indigo-500"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
