"use client";

import { useState, useEffect } from "react";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import {
  createParticipant,
  getGroups,
  getBrands,
  createGroup,
  createBrand,
} from "../actions";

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
};

export default function AddMemberPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [consentGiven, setConsentGiven] = useState(false);
  const [showGroupSection, setShowGroupSection] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState("");

  // Brand creation state
  const [isCreatingBrand, setIsCreatingBrand] = useState(false);
  const [newBrand, setNewBrand] = useState({
    name: "",
    description: "",
    category: "",
  });

  // Group creation state
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  const [brandSearch, setBrandSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch brands on component mount
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setIsLoadingBrands(true);
        const fetchedBrands = await getBrands();
        setBrands(fetchedBrands);
      } catch (err) {
        console.error("Error fetching brands:", err);
        setError("Failed to load brands");
      } finally {
        setIsLoadingBrands(false);
      }
    };

    fetchBrands();
  }, []);

  // Fetch groups when group section is shown
  useEffect(() => {
    if (showGroupSection && groups.length === 0) {
      const fetchGroups = async () => {
        try {
          setIsLoadingGroups(true);
          const fetchedGroups = await getGroups();
          setGroups(fetchedGroups);
        } catch (err) {
          console.error("Error fetching groups:", err);
          setError("Failed to load groups");
        } finally {
          setIsLoadingGroups(false);
        }
      };

      fetchGroups();
    }
  }, [showGroupSection, groups.length]);

  const handleBrandToggle = (brandId: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandId)
        ? prev.filter((id) => id !== brandId)
        : [...prev, brandId],
    );
  };

  const handleCreateBrand = async () => {
    if (newBrand.name.trim()) {
      try {
        const created = await createBrand(
          newBrand.name.trim(),
          newBrand.description.trim() || null,
          newBrand.category.trim() || "General",
        );
        setBrands([...brands, created]);
        setNewBrand({ name: "", description: "", category: "" });
        setIsCreatingBrand(false);
      } catch (err) {
        console.error("Error creating brand:", err);
        setError("Failed to create brand");
      }
    }
  };

  const handleCancelCreateBrand = () => {
    setNewBrand({ name: "", description: "", category: "" });
    setIsCreatingBrand(false);
  };

  const handleCreateGroup = async () => {
    if (newGroupName.trim()) {
      try {
        const created = await createGroup(newGroupName.trim());
        setGroups([...groups, created]);
        setSelectedGroup(created.id);
        setNewGroupName("");
        setIsCreatingGroup(false);
      } catch (err) {
        console.error("Error creating group:", err);
        setError("Failed to create group");
      }
    }
  };

  const handleCancelCreateGroup = () => {
    setNewGroupName("");
    setIsCreatingGroup(false);
  };

  const filteredBrands = brands.filter(
    (brand) =>
      brand.name.toLowerCase().includes(brandSearch.toLowerCase()) ||
      brand.description?.toLowerCase().includes(brandSearch.toLowerCase()) ||
      brand.category.toLowerCase().includes(brandSearch.toLowerCase()),
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("🔵 Form submitted - starting process");
    setError(null);
    setIsSubmitting(true);
    console.log("🔵 isSubmitting set to true");

    try {
      const formData = new FormData(e.currentTarget);

      // Add selected brands as JSON string
      formData.append("brandIds", JSON.stringify(selectedBrands));
      console.log("🔵 Brand IDs added to formData:", selectedBrands);

      // Add group ID if selected
      if (selectedGroup) {
        formData.append("groupId", selectedGroup);
        console.log("🔵 Group ID added to formData:", selectedGroup);
      }

      console.log("🔵 Calling createParticipant...");
      // Call the server action with FormData
      const result = await createParticipant(formData);
      console.log("✅ createParticipant returned successfully:", result);

      // Success - redirect or reset form
      console.log("🔵 Redirecting to /dashboard/participants");
      window.location.href = "/dashboard/participants";
      console.log(
        "🔵 Redirect called (this may not log if redirect is immediate)",
      );
    } catch (err) {
      console.error("❌ Error creating participant:", err);
      console.error("❌ Error type:", typeof err);
      console.error("❌ Error details:", {
        message: err instanceof Error ? err.message : "Unknown error",
        stack: err instanceof Error ? err.stack : undefined,
      });
      setError(
        err instanceof Error ? err.message : "Failed to create participant",
      );
      console.log("🔵 Error state set");
    } finally {
      console.log("🔵 Finally block reached - setting isSubmitting to false");
      setIsSubmitting(false);
      console.log("🔵 isSubmitting set to false");
    }
  };

  return (
    <>
      <div>
        <div className="">
          {/* Main Content */}
          <main className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Add Participant
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Add a new member and assign brands to help them learn to
                  identify scams.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-lg bg-rose-50 p-4 dark:bg-rose-900/20">
                  <p className="text-sm text-rose-800 dark:text-rose-200">
                    {error}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-6">
                    Basic Information
                  </h2>

                  <div className="space-y-6">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        placeholder="e.g., Mom, Alex, Teen"
                        className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                      />
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        A friendly name like &quot;Mom&quot;, &quot;Dad&quot;,
                        or their first name
                      </p>
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                      >
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        placeholder="member@example.com"
                        className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Brand Selection */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                        Brands
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Select one or more brands for this participant
                      </p>
                    </div>
                    {!isCreatingBrand && (
                      <button
                        type="button"
                        onClick={() => setIsCreatingBrand(true)}
                        className="inline-flex items-center gap-x-1.5 rounded-md bg-indigo-600 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                      >
                        <PlusIcon className="size-4" />
                        Custom
                      </button>
                    )}
                  </div>

                  {/* Search */}
                  <div className="mb-4">
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon
                          className="size-5 text-gray-400"
                          aria-hidden="true"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Search brands..."
                        value={brandSearch}
                        onChange={(e) => setBrandSearch(e.target.value)}
                        className="block w-full rounded-md border-0 py-2 pl-10 pr-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Create Custom Brand Form */}
                  {isCreatingBrand && (
                    <div className="mb-6 rounded-lg bg-gray-50 p-4 dark:bg-white/5">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                        Create Custom Brand
                      </h3>
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Brand name *"
                          value={newBrand.name}
                          onChange={(e) =>
                            setNewBrand({ ...newBrand, name: e.target.value })
                          }
                          className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          placeholder="Description"
                          value={newBrand.description}
                          onChange={(e) =>
                            setNewBrand({
                              ...newBrand,
                              description: e.target.value,
                            })
                          }
                          className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          placeholder="Category (optional)"
                          value={newBrand.category}
                          onChange={(e) =>
                            setNewBrand({
                              ...newBrand,
                              category: e.target.value,
                            })
                          }
                          className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleCreateBrand}
                            disabled={!newBrand.name.trim()}
                            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                          >
                            Create Brand
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelCreateBrand}
                            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:ring-0 dark:hover:bg-white/20"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Brands List */}
                  {isLoadingBrands ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Loading brands...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {filteredBrands.length === 0 ? (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                          No brands found
                        </p>
                      ) : (
                        filteredBrands.map((brand) => {
                          const isSelected = selectedBrands.includes(brand.id);

                          return (
                            <div
                              key={brand.id}
                              className={`rounded-lg border p-4 transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-500/10"
                                  : "border-gray-200 bg-white hover:border-gray-300 dark:border-white/10 dark:bg-gray-800/50 dark:hover:border-white/20"
                              }`}
                              onClick={() => handleBrandToggle(brand.id)}
                            >
                              <div className="flex items-start gap-3">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleBrandToggle(brand.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="mt-1 size-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 dark:border-white/10 dark:bg-white/5"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {brand.name}
                                    </span>
                                    <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                      {brand.category}
                                    </span>
                                    {brand.isCustom && (
                                      <span className="inline-flex items-center rounded-md bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                                        Custom
                                      </span>
                                    )}
                                  </div>
                                  {brand.description && (
                                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                      {brand.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {selectedBrands.length === 0 && (
                    <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
                      ⚠️ Please select at least one brand
                    </p>
                  )}

                  {/* Selected Brands Summary */}
                  {selectedBrands.length > 0 && (
                    <div className="mt-4 rounded-lg bg-gray-50 p-3 dark:bg-white/5">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Selected: {selectedBrands.length} brand
                        {selectedBrands.length !== 1 ? "s" : ""}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedBrands.map((brandId) => {
                          const brand = brands.find((b) => b.id === brandId);
                          return (
                            <span
                              key={brandId}
                              className="inline-flex items-center gap-x-1.5 rounded-md bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                            >
                              {brand?.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Consent */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-6">
                    Consent & Privacy
                  </h2>

                  <label className="relative flex items-start">
                    <div className="flex h-6 items-center">
                      <input
                        type="checkbox"
                        checked={consentGiven}
                        onChange={(e) => setConsentGiven(e.target.checked)}
                        className="size-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 dark:border-white/10 dark:bg-white/5"
                      />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                      <span className="font-medium text-gray-900 dark:text-white">
                        I have obtained consent from this member{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <p className="text-gray-500 dark:text-gray-400">
                        This member understands they will receive simulated
                        phishing tests as part of their security awareness
                        training.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Optional Group Assignment */}
                {!showGroupSection && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowGroupSection(true)}
                      className="inline-flex items-center gap-x-2 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      <PlusIcon className="size-4" />
                      Assign to a group (optional)
                    </button>
                  </div>
                )}

                {showGroupSection && (
                  <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                        Group Assignment
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setShowGroupSection(false);
                          setSelectedGroup("");
                        }}
                        className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      >
                        Remove
                      </button>
                    </div>

                    {isLoadingGroups ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Loading groups...
                      </p>
                    ) : !isCreatingGroup ? (
                      <div className="space-y-2">
                        <select
                          id="group"
                          name="group"
                          value={selectedGroup}
                          onChange={(e) => setSelectedGroup(e.target.value)}
                          className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                        >
                          <option value="">Select a group (optional)</option>
                          {groups.map((group) => (
                            <option key={group.id} value={group.id}>
                              {group.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setIsCreatingGroup(true)}
                          className="inline-flex items-center gap-x-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                          <PlusIcon className="size-4" />
                          Create new group
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            placeholder="Enter group name"
                            className="block flex-1 rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:focus:ring-indigo-500"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleCreateGroup();
                              }
                              if (e.key === "Escape") {
                                handleCancelCreateGroup();
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleCreateGroup}
                            disabled={!newGroupName.trim()}
                            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelCreateGroup}
                            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:ring-0 dark:hover:bg-white/20"
                          >
                            Cancel
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Press Enter to create or Escape to cancel
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:ring-0 dark:hover:bg-white/20"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      !consentGiven ||
                      selectedBrands.length === 0 ||
                      isSubmitting
                    }
                    className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    {isSubmitting ? "Adding..." : "Add Participant"}
                  </button>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
