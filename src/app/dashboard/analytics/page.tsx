"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChartBarIcon,
  UserGroupIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  TrophyIcon,
  ShieldExclamationIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import {
  getAnalytics,
  getTestActivityOverTime,
  getMostVulnerableParticipants,
  getTopPerformingParticipants,
  getBrandEffectiveness,
  getGroupPerformance,
  getRecentActivity,
} from "./actions";

type Analytics = Awaited<ReturnType<typeof getAnalytics>>;
type ActivityData = Awaited<ReturnType<typeof getTestActivityOverTime>>;
type ParticipantStats = Awaited<
  ReturnType<typeof getMostVulnerableParticipants>
>[number];
type BrandStats = Awaited<ReturnType<typeof getBrandEffectiveness>>[number];
type GroupStats = Awaited<ReturnType<typeof getGroupPerformance>>[number];
type Activity = Awaited<ReturnType<typeof getRecentActivity>>[number];

export default function AnalyticsDashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [activityData, setActivityData] = useState<ActivityData>([]);
  const [vulnerableParticipants, setVulnerableParticipants] = useState<
    ParticipantStats[]
  >([]);
  const [topPerformers, setTopPerformers] = useState<ParticipantStats[]>([]);
  const [brandStats, setBrandStats] = useState<BrandStats[]>([]);
  const [groupStats, setGroupStats] = useState<GroupStats[]>([]);
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      const [
        analyticsData,
        activityChartData,
        vulnerable,
        performers,
        brands,
        groups,
        activity,
      ] = await Promise.all([
        getAnalytics(),
        getTestActivityOverTime(),
        getMostVulnerableParticipants(),
        getTopPerformingParticipants(),
        getBrandEffectiveness(),
        getGroupPerformance(),
        getRecentActivity(15),
      ]);

      setAnalytics(analyticsData);
      setActivityData(activityChartData);
      setVulnerableParticipants(vulnerable);
      setTopPerformers(performers);
      setBrandStats(brands);
      setGroupStats(groups);
      setRecentActivity(activity);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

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
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${styles[status as keyof typeof styles] || styles.PENDING}`}
      >
        {status}
      </span>
    );
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-indigo-600 border-r-transparent"></div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600 dark:text-gray-400">
          Failed to load analytics
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Analytics Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Comprehensive insights into your phishing simulation program
          </p>
        </div>

        {/* Key Metrics */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Participants */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Participants
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {analytics.overview.totalParticipants}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {analytics.overview.activeParticipants} active (30d)
                </p>
              </div>
              <UserGroupIcon className="h-12 w-12 text-indigo-400" />
            </div>
          </div>

          {/* Total Tests */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Tests
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {analytics.overview.totalTests}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {analytics.overview.recentTests} in last 7 days
                </p>
              </div>
              <EnvelopeIcon className="h-12 w-12 text-blue-400" />
            </div>
          </div>

          {/* Click Rate */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Click Rate
                </p>
                <p className="mt-2 text-3xl font-bold text-red-600 dark:text-red-400">
                  {analytics.overview.clickRate}%
                </p>
                <p className="mt-1 flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <ArrowTrendingDownIcon className="mr-1 h-3 w-3 text-green-500" />
                  Lower is better
                </p>
              </div>
              <ExclamationTriangleIcon className="h-12 w-12 text-red-400" />
            </div>
          </div>

          {/* Pass Rate */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Pass Rate
                </p>
                <p className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">
                  {analytics.overview.passRate}%
                </p>
                <p className="mt-1 flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <ArrowTrendingUpIcon className="mr-1 h-3 w-3 text-green-500" />
                  Higher is better
                </p>
              </div>
              <TrophyIcon className="h-12 w-12 text-green-400" />
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Activity Chart */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Test Activity (Last 30 Days)
            </h2>
            <div className="space-y-2">
              {activityData.slice(-14).map((day) => {
                const maxValue = Math.max(...activityData.map((d) => d.total));
                const totalWidth =
                  maxValue > 0 ? (day.total / maxValue) * 100 : 0;
                const clickedWidth =
                  day.total > 0 ? (day.clicked / day.total) * 100 : 0;

                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-16">
                      {new Date(day.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <div className="flex-1">
                      <div className="h-6 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          style={{ width: `${totalWidth}%` }}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-500"
                            style={{ width: `${clickedWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <span className="text-gray-600 dark:text-gray-400">
                        {day.total}
                      </span>
                      {day.clicked > 0 && (
                        <span className="text-red-600 dark:text-red-400">
                          ({day.clicked} clicked)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-gradient-to-r from-blue-500 to-indigo-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  Total Tests
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-gradient-to-r from-red-500 to-orange-500" />
                <span className="text-gray-600 dark:text-gray-400">
                  Clicked
                </span>
              </div>
            </div>
          </div>

          {/* Status Distribution */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Test Status Distribution
            </h2>
            <div className="space-y-4">
              {Object.entries(analytics.statusCounts).map(([status, count]) => {
                const percentage =
                  analytics.overview.totalTests > 0
                    ? Math.round((count / analytics.overview.totalTests) * 100)
                    : 0;

                const colors = {
                  PENDING: "bg-yellow-500",
                  SENT: "bg-blue-500",
                  DELIVERED: "bg-indigo-500",
                  COMPLETED: "bg-red-500",
                  CANCELLED: "bg-gray-500",
                };

                return (
                  <div key={status}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {status}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {count} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={`h-full rounded-full ${colors[status as keyof typeof colors]}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Participants Tables */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Most Vulnerable */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Most Vulnerable
              </h2>
              <ShieldExclamationIcon className="h-6 w-6 text-red-400" />
            </div>
            {vulnerableParticipants.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No data available yet
              </p>
            ) : (
              <div className="space-y-3">
                {vulnerableParticipants
                  .slice(0, 5)
                  .map((participant, index) => (
                    <Link
                      key={participant.id}
                      href={`/dashboard/participants/${participant.id}`}
                      className="flex items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-600 dark:bg-red-900/30 dark:text-red-400">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {participant.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {participant.groupName}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-600 dark:text-red-400">
                          {participant.clickRate}%
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {participant.clickedTests}/{participant.sentTests}
                        </p>
                      </div>
                    </Link>
                  ))}
              </div>
            )}
          </div>

          {/* Top Performers */}
          <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Top Performers
              </h2>
              <TrophyIcon className="h-6 w-6 text-green-400" />
            </div>
            {topPerformers.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No data available yet
              </p>
            ) : (
              <div className="space-y-3">
                {topPerformers.slice(0, 5).map((participant, index) => (
                  <Link
                    key={participant.id}
                    href={`/dashboard/participants/${participant.id}`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-600 dark:bg-green-900/30 dark:text-green-400">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {participant.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {participant.groupName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600 dark:text-green-400">
                        {participant.clickRate}%
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {participant.clickedTests}/{participant.sentTests}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Brand Effectiveness */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Brand Effectiveness (Most Clicked Brands)
          </h2>
          {brandStats.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No brand data available yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Brand
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Category
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Tests
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Clicked
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      Click Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {brandStats.map((brand) => (
                    <tr key={brand.brandId}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                        {brand.brandName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                        {brand.category}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400">
                        {brand.totalTests}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400">
                        {brand.clickedTests}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-300">
                          {brand.clickRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Group Performance */}
        {groupStats.length > 0 && (
          <div className="mb-8 rounded-lg bg-white p-6 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Group Performance
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groupStats.map((group) => (
                <div
                  key={group.id}
                  className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {group.name}
                  </h3>
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Participants
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {group.totalParticipants}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Tests Sent
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {group.sentTests}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Click Rate
                      </span>
                      <span className="font-bold text-red-600 dark:text-red-400">
                        {group.clickRate}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No recent activity
            </p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                >
                  <div className="flex items-center gap-3">
                    <ClockIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.participantName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.brandName} • {activity.medium}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(activity.status)}
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(activity.sentAt || activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
