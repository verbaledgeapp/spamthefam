"use client";

import { useState } from "react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import {
  ChevronRightIcon,
  ChevronUpDownIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  ChatBubbleLeftIcon,
  PhoneIcon,
} from "@heroicons/react/20/solid";

const testStatus = {
  pending:
    "text-yellow-500 bg-yellow-500/10 dark:text-yellow-400 dark:bg-yellow-400/10",
  passed:
    "text-green-500 bg-green-500/10 dark:text-green-400 dark:bg-green-400/10",
  failed: "text-rose-500 bg-rose-500/10 dark:text-rose-400 dark:bg-rose-400/10",
  scheduled:
    "text-blue-500 bg-blue-500/10 dark:text-blue-400 dark:bg-blue-400/10",
};

const mediumIcons = {
  Email: EnvelopeIcon,
  SMS: DevicePhoneMobileIcon,
  WhatsApp: ChatBubbleLeftIcon,
  Phone: PhoneIcon,
};

const groups = [
  { id: 1, name: "Family", participantCount: 8, testsSent: 24, avgScore: 78 },
  { id: 2, name: "Friends", participantCount: 12, testsSent: 36, avgScore: 65 },
  {
    id: 3,
    name: "Colleagues",
    participantCount: 15,
    testsSent: 45,
    avgScore: 82,
  },
  {
    id: 4,
    name: "Remote Team",
    participantCount: 6,
    testsSent: 18,
    avgScore: 71,
  },
];

const participants = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+1 (555) 123-4567",
    group: "Family",
    assignedTemplates: ["Coinbase", "Bank of America"],
    recentTests: [
      {
        template: "Coinbase",
        medium: "Email",
        status: "passed",
        score: 85,
        date: "2h ago",
      },
      {
        template: "Bank of America",
        medium: "SMS",
        status: "failed",
        score: 45,
        date: "1d ago",
      },
    ],
    totalTests: 8,
    passRate: 75,
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "mchen@email.com",
    phone: "+1 (555) 234-5678",
    group: "Family",
    assignedTemplates: ["Xfinity", "Coinbase", "Bank of America"],
    recentTests: [
      {
        template: "Xfinity",
        medium: "WhatsApp",
        status: "passed",
        score: 92,
        date: "5h ago",
      },
      {
        template: "Coinbase",
        medium: "Email",
        status: "passed",
        score: 88,
        date: "2d ago",
      },
    ],
    totalTests: 12,
    passRate: 83,
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    phone: "+1 (555) 345-6789",
    group: "Friends",
    assignedTemplates: ["Bank of America", "Xfinity"],
    recentTests: [
      {
        template: "Bank of America",
        medium: "Phone",
        status: "scheduled",
        score: null,
        date: "Tomorrow",
      },
      {
        template: "Xfinity",
        medium: "SMS",
        status: "failed",
        score: 35,
        date: "3d ago",
      },
    ],
    totalTests: 6,
    passRate: 50,
  },
  {
    id: 4,
    name: "David Park",
    email: "dpark@email.com",
    phone: "+1 (555) 456-7890",
    group: "Colleagues",
    assignedTemplates: ["Coinbase", "Xfinity"],
    recentTests: [
      {
        template: "Coinbase",
        medium: "Email",
        status: "passed",
        score: 95,
        date: "1h ago",
      },
      {
        template: "Xfinity",
        medium: "SMS",
        status: "passed",
        score: 90,
        date: "12h ago",
      },
    ],
    totalTests: 15,
    passRate: 93,
  },
  {
    id: 5,
    name: "Jessica Martinez",
    email: "jmart@email.com",
    phone: "+1 (555) 567-8901",
    group: "Friends",
    assignedTemplates: ["Bank of America"],
    recentTests: [
      {
        template: "Bank of America",
        medium: "WhatsApp",
        status: "pending",
        score: null,
        date: "In progress",
      },
    ],
    totalTests: 4,
    passRate: 75,
  },
  {
    id: 6,
    name: "Robert Wilson",
    email: "rwilson@email.com",
    phone: "+1 (555) 678-9012",
    group: "Colleagues",
    assignedTemplates: ["Coinbase", "Bank of America", "Xfinity"],
    recentTests: [
      {
        template: "Xfinity",
        medium: "Email",
        status: "passed",
        score: 87,
        date: "6h ago",
      },
      {
        template: "Coinbase",
        medium: "Phone",
        status: "failed",
        score: 42,
        date: "1d ago",
      },
    ],
    totalTests: 18,
    passRate: 72,
  },
];

const activityItems = [
  {
    participant: {
      name: "Sarah Johnson",
      imageUrl:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    template: "Coinbase",
    medium: "Email",
    status: "passed",
    score: 85,
    date: "2h",
    dateTime: "2024-01-26T10:00",
  },
  {
    participant: {
      name: "Michael Chen",
      imageUrl:
        "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    template: "Xfinity",
    medium: "WhatsApp",
    status: "passed",
    score: 92,
    date: "5h",
    dateTime: "2024-01-26T07:00",
  },
  {
    participant: {
      name: "David Park",
      imageUrl:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    template: "Coinbase",
    medium: "Email",
    status: "passed",
    score: 95,
    date: "1h",
    dateTime: "2024-01-26T11:00",
  },
  {
    participant: {
      name: "Emily Rodriguez",
      imageUrl:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    template: "Xfinity",
    medium: "SMS",
    status: "failed",
    score: 35,
    date: "3d",
    dateTime: "2024-01-23T14:00",
  },
  {
    participant: {
      name: "Robert Wilson",
      imageUrl:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
    },
    template: "Xfinity",
    medium: "Email",
    status: "passed",
    score: 87,
    date: "6h",
    dateTime: "2024-01-26T06:00",
  },
];

function classNames(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-rose-600 dark:text-rose-400";
}

export default function SpamTestingDashboard() {
  const [selectedGroup, setSelectedGroup] = useState("All");
  const filteredParticipants =
    selectedGroup === "All"
      ? participants
      : participants.filter((p) => p.group === selectedGroup);

  return (
    <>
      <div>
        <div className="">
          <main className="lg:pr-96">
            <header className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6 sm:py-6 lg:px-8 dark:border-white/5">
              <h1 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                Test Participants
              </h1>

              {/* Filter and sort */}
              <div className="flex items-center gap-x-3">
                <Menu as="div" className="relative">
                  <MenuButton className="flex items-center gap-x-1 text-sm/6 font-medium text-gray-900 dark:text-white">
                    Group: {selectedGroup}
                    <ChevronUpDownIcon
                      aria-hidden="true"
                      className="size-5 text-gray-500"
                    />
                  </MenuButton>
                  <MenuItems
                    transition
                    className="absolute right-0 z-10 mt-2.5 w-40 origin-top-right rounded-md bg-white py-2 shadow-lg outline outline-1 outline-gray-900/5 transition data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
                  >
                    <MenuItem>
                      <button
                        onClick={() => setSelectedGroup("All")}
                        className="block w-full px-3 py-1 text-left text-sm/6 text-gray-900 data-[focus]:bg-gray-50 data-[focus]:outline-none dark:text-white dark:data-[focus]:bg-white/5"
                      >
                        All Groups
                      </button>
                    </MenuItem>
                    {groups.map((group) => (
                      <MenuItem key={group.name}>
                        <button
                          onClick={() => setSelectedGroup(group.name)}
                          className="block w-full px-3 py-1 text-left text-sm/6 text-gray-900 data-[focus]:bg-gray-50 data-[focus]:outline-none dark:text-white dark:data-[focus]:bg-white/5"
                        >
                          {group.name}
                        </button>
                      </MenuItem>
                    ))}
                  </MenuItems>
                </Menu>
              </div>
            </header>

            {/* Participants list */}
            <ul
              role="list"
              className="divide-y divide-gray-100 dark:divide-white/5"
            >
              {filteredParticipants.map((participant) => (
                <li
                  key={participant.id}
                  className="relative flex items-center space-x-4 px-4 py-4 sm:px-6 lg:px-8"
                >
                  <div className="min-w-0 flex-auto">
                    <div className="flex items-center gap-x-3">
                      <h2 className="min-w-0 text-sm/6 font-semibold text-gray-900 dark:text-white">
                        <a href="#" className="flex gap-x-2">
                          <span className="truncate">{participant.name}</span>
                          <span className="absolute inset-0" />
                        </a>
                      </h2>
                      <div className="flex items-center gap-x-2">
                        {participant.assignedTemplates.map((template) => (
                          <span
                            key={template}
                            className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-400/10 dark:text-indigo-400 dark:ring-indigo-400/30"
                          >
                            {template}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-x-2 text-xs/5 text-gray-500 dark:text-gray-400">
                      <p className="truncate">{participant.email}</p>
                      <svg
                        viewBox="0 0 2 2"
                        className="size-0.5 fill-gray-300 dark:fill-gray-500"
                      >
                        <circle r={1} cx={1} cy={1} />
                      </svg>
                      <p className="whitespace-nowrap">{participant.phone}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-x-4 text-xs/5">
                      <div className="flex items-center gap-x-1.5">
                        <span className="text-gray-500 dark:text-gray-400">
                          Tests sent:
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {participant.totalTests}
                        </span>
                      </div>
                      <div className="flex items-center gap-x-1.5">
                        <span className="text-gray-500 dark:text-gray-400">
                          Pass rate:
                        </span>
                        <span
                          className={classNames(
                            "font-medium",
                            getScoreColor(participant.passRate),
                          )}
                        >
                          {participant.passRate}%
                        </span>
                      </div>
                      {participant.recentTests[0] && (
                        <>
                          <svg
                            viewBox="0 0 2 2"
                            className="size-0.5 fill-gray-300 dark:fill-gray-500"
                          >
                            <circle r={1} cx={1} cy={1} />
                          </svg>
                          <div className="flex items-center gap-x-1.5">
                            <span className="text-gray-500 dark:text-gray-400">
                              Latest:
                            </span>
                            <div
                              className={classNames(
                                testStatus[participant.recentTests[0].status],
                                "flex-none rounded-full p-1",
                              )}
                            >
                              <div className="size-1.5 rounded-full bg-current" />
                            </div>
                            <span className="text-gray-700 dark:text-gray-300">
                              {participant.recentTests[0].date}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-x-2">
                    <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10 dark:bg-gray-400/10 dark:text-gray-400 dark:ring-gray-400/20">
                      {participant.group}
                    </span>
                  </div>
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="size-5 flex-none text-gray-400"
                  />
                </li>
              ))}
            </ul>
          </main>

          {/* Activity feed */}
          <aside className="bg-gray-50 lg:fixed lg:bottom-0 lg:right-0 lg:top-16 lg:w-96 lg:overflow-y-auto lg:border-l lg:border-gray-200 dark:bg-black/10 dark:lg:border-white/5">
            <header className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6 sm:py-6 lg:px-8 dark:border-white/5">
              <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
              <a
                href="#"
                className="text-sm/6 font-semibold text-indigo-600 dark:text-indigo-400"
              >
                View all
              </a>
            </header>
            <ul
              role="list"
              className="divide-y divide-gray-100 dark:divide-white/5"
            >
              {activityItems.map((item, index) => {
                const MediumIcon = mediumIcons[item.medium];
                return (
                  <li key={index} className="px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-x-3">
                      <img
                        alt=""
                        src={item.participant.imageUrl}
                        className="size-6 flex-none rounded-full bg-gray-100 outline outline-1 -outline-offset-1 outline-black/5 dark:bg-gray-800 dark:outline-white/10"
                      />
                      <h3 className="flex-auto truncate text-sm/6 font-semibold text-gray-900 dark:text-white">
                        {item.participant.name}
                      </h3>
                      <time
                        dateTime={item.dateTime}
                        className="flex-none text-xs text-gray-500 dark:text-gray-600"
                      >
                        {item.date}
                      </time>
                    </div>
                    <div className="mt-3 flex items-center gap-x-2.5">
                      <div
                        className={classNames(
                          testStatus[item.status],
                          "flex-none rounded-full p-1",
                        )}
                      >
                        <div className="size-2 rounded-full bg-current" />
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-400">
                        <span className="font-medium">{item.template}</span>{" "}
                        test via{" "}
                        <span className="font-medium">{item.medium}</span>
                      </p>
                    </div>
                    {item.score !== null && (
                      <div className="mt-2 flex items-center gap-x-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Score:
                        </span>
                        <span
                          className={classNames(
                            "text-sm font-semibold",
                            getScoreColor(item.score),
                          )}
                        >
                          {item.score}/100
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </div>
    </>
  );
}
