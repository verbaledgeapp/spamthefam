"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { useEffect } from "react";

import Link from "next/link";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  MenuItems,
  Menu,
  MenuButton,
  MenuItem,
  TransitionChild,
} from "@headlessui/react";
import {
  ChartBarSquareIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  DocumentDuplicateIcon,
  BeakerIcon,
  ClockIcon,
  XMarkIcon,
  BellIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { Bars3Icon, PlusIcon } from "@heroicons/react/20/solid";

// const userNavigation = [
//   { name: "Your profile", href: "#" },
//   { name: "Sign out", href: "#" },
// ];

const navigation = [
  {
    name: "Manage Participant",
    href: "participants",
    icon: UserGroupIcon,
    current: true,
  },
  //{ name: "Templates", href: "#", icon: DocumentDuplicateIcon, current: false },
  { name: "Active Tests", href: "/tests", icon: BeakerIcon, current: false },
  //{ name: "Test History", href: "#", icon: ClockIcon, current: false },
  {
    name: "Analytics",
    href: "/analytics",
    icon: ChartBarSquareIcon,
    current: false,
  },
  { name: "Settings", href: "#", icon: Cog6ToothIcon, current: false },
];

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

function classNames(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function Dashboard({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/sign-in");
    }
  }, [isPending, session, router]);

  if (isPending)
    return <p className="text-center mt-8 text-white">Loading...</p>;
  if (!session?.user)
    return <p className="text-center mt-8 text-white">Redirecting...</p>;

  const { user } = session;

  return (
    <>
      <div>
        <Dialog
          open={sidebarOpen}
          onClose={setSidebarOpen}
          className="relative z-50 xl:hidden"
        >
          <DialogBackdrop
            transition
            className="fixed inset-0 bg-gray-900/80 transition-opacity duration-300 ease-linear data-[closed]:opacity-0"
          />

          <div className="fixed inset-0 flex">
            <DialogPanel
              transition
              className="relative mr-16 flex w-full max-w-xs flex-1 transform transition duration-300 ease-in-out data-[closed]:-translate-x-full"
            >
              <TransitionChild>
                <div className="absolute left-full top-0 flex w-16 justify-center pt-5 duration-300 ease-in-out data-[closed]:opacity-0">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="-m-2.5 p-2.5"
                  >
                    <span className="sr-only">Close sidebar</span>
                    <XMarkIcon
                      aria-hidden="true"
                      className="size-6 text-white"
                    />
                  </button>
                </div>
              </TransitionChild>

              {/* Sidebar component */}
              <div className="relative flex grow flex-col gap-y-5 overflow-y-auto bg-gray-50 px-6 dark:bg-gray-900 dark:ring dark:ring-white/10 dark:before:pointer-events-none dark:before:absolute dark:before:inset-0 dark:before:bg-black/10">
                <div className="relative flex h-16 shrink-0 items-center">
                  <div className="flex items-center gap-x-2">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 dark:bg-indigo-500">
                      <BeakerIcon className="size-5 text-white" />
                    </div>
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      SpamMyFam
                    </span>
                  </div>
                </div>
                <nav className="relative flex flex-1 flex-col">
                  <ul role="list" className="flex flex-1 flex-col gap-y-7">
                    <li>
                      <ul role="list" className="-mx-2 space-y-1">
                        {navigation.map((item) => (
                          <li key={item.name}>
                            <Link
                              href={`/dashboard/${item.href}`}
                              className={classNames(
                                item.current
                                  ? "bg-gray-100 text-indigo-600 dark:bg-white/5 dark:text-white"
                                  : "text-gray-700 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white",
                                "group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold",
                              )}
                            >
                              <item.icon
                                aria-hidden="true"
                                className={classNames(
                                  item.current
                                    ? "text-indigo-600 dark:text-white"
                                    : "text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-white",
                                  "size-6 shrink-0",
                                )}
                              />
                              {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                    <li>
                      <div className="flex items-center justify-between">
                        <div className="text-xs/6 font-semibold text-gray-400">
                          Your groups
                        </div>
                        <button className="rounded p-1 hover:bg-gray-100 dark:hover:bg-white/5">
                          <PlusIcon className="size-4 text-gray-400" />
                        </button>
                      </div>
                      <ul role="list" className="-mx-2 mt-2 space-y-1">
                        {groups.map((group) => (
                          <li key={group.name}>
                            <a
                              href="#"
                              className="group flex items-center justify-between gap-x-3 rounded-md p-2 text-sm/6 font-semibold text-gray-700 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
                            >
                              <span className="truncate">{group.name}</span>
                              <span className="flex size-5 shrink-0 items-center justify-center rounded bg-gray-100 text-[0.625rem] font-medium text-gray-600 dark:bg-white/5 dark:text-gray-400">
                                {group.participantCount}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </li>
                  </ul>
                </nav>
              </div>
            </DialogPanel>
          </div>
        </Dialog>

        {/* Static sidebar for desktop */}
        <div className="hidden xl:fixed xl:inset-y-0 xl:z-50 xl:flex xl:w-72 xl:flex-col dark:bg-gray-900">
          <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-gray-50 px-6 ring-1 ring-gray-200 dark:bg-black/10 dark:ring-white/5">
            <div className="flex h-16 shrink-0 items-center">
              <div className="flex items-center gap-x-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 dark:bg-indigo-500">
                  <BeakerIcon className="size-5 text-white" />
                </div>
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  SpamMyFam
                </span>
              </div>
            </div>
            <nav className="flex flex-1 flex-col">
              <ul role="list" className="flex flex-1 flex-col gap-y-7">
                <li>
                  <ul role="list" className="-mx-2 space-y-1">
                    {navigation.map((item) => (
                      <li key={item.name}>
                        <Link
                          href={`/dashboard/${item.href}`}
                          className={classNames(
                            item.current
                              ? "bg-gray-100 text-indigo-600 dark:bg-white/5 dark:text-white"
                              : "text-gray-700 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white",
                            "group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold",
                          )}
                        >
                          <item.icon
                            aria-hidden="true"
                            className={classNames(
                              item.current
                                ? "text-indigo-600 dark:text-white"
                                : "text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-white",
                              "size-6 shrink-0",
                            )}
                          />
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
                <li>
                  <div className="flex items-center justify-between">
                    <div className="text-xs/6 font-semibold text-gray-500 dark:text-gray-400">
                      Your groups
                    </div>
                    <button className="rounded p-1 hover:bg-gray-100 dark:hover:bg-white/5">
                      <PlusIcon className="size-4 text-gray-500 dark:text-gray-400" />
                    </button>
                  </div>
                  <ul role="list" className="-mx-2 mt-2 space-y-1">
                    {groups.map((group) => (
                      <li key={group.name}>
                        <a
                          href="#"
                          className="group flex items-center justify-between gap-x-3 rounded-md p-2 text-sm/6 font-semibold text-gray-700 hover:bg-gray-100 hover:text-indigo-600 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
                        >
                          <span className="truncate">{group.name}</span>
                          <span className="flex size-5 shrink-0 items-center justify-center rounded bg-gray-100 text-[0.625rem] font-medium text-gray-600 dark:bg-white/5 dark:text-gray-400">
                            {group.participantCount}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="lg:pl-72">
          <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8 dark:border-white/10 dark:bg-gray-900 dark:shadow-none">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="-m-2.5 p-2.5 text-gray-700 hover:text-gray-900 lg:hidden dark:text-gray-400 dark:hover:text-white"
            >
              <span className="sr-only">Open sidebar</span>
              <Bars3Icon aria-hidden="true" className="size-6" />
            </button>

            {/* Separator */}
            <div
              aria-hidden="true"
              className="h-6 w-px bg-gray-200 lg:hidden dark:bg-white/10"
            />

            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
              <div className="flex items-center gap-x-4 lg:gap-x-6 ml-auto">
                <button
                  type="button"
                  className="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500 dark:hover:text-white"
                >
                  <span className="sr-only">View notifications</span>
                  <BellIcon aria-hidden="true" className="size-6" />
                </button>

                {/* Separator */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200 dark:lg:bg-white/10"
                />

                {/* Profile dropdown */}
                <Menu as="div" className="relative">
                  <MenuButton className="relative flex items-center">
                    <span className="absolute -inset-1.5" />
                    <span className="sr-only">Open user menu</span>
                    <div className="size-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold text-sm">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name ?? "User avatar"}
                          className="size-8 rounded-full object-cover"
                        />
                      ) : (
                        <span>{user.name?.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <span className="hidden lg:flex lg:items-center">
                      <span
                        aria-hidden="true"
                        className="ml-4 text-sm/6 font-semibold text-gray-900 dark:text-white"
                      >
                        {user.name}
                      </span>
                      <ChevronDownIcon
                        aria-hidden="true"
                        className="ml-2 size-5 text-gray-400 dark:text-gray-500"
                      />
                    </span>
                  </MenuButton>
                  <MenuItems
                    transition
                    className="absolute right-0 z-10 mt-2.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg  outline-1 outline-gray-900/5 transition data-[closed]:scale-95 data-[closed]:transform data-[closed]:opacity-0 data-[enter]:duration-100 data-[leave]:duration-75 data-[enter]:ease-out data-[leave]:ease-in dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
                  >
                    <MenuItem key={3}>
                      <button
                        onClick={() => signOut()}
                        className="block px-3 py-1 text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-none dark:text-white dark:data-focus:bg-white/5"
                      >
                        Sign Out
                      </button>
                    </MenuItem>
                  </MenuItems>
                </Menu>
              </div>
            </div>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}
