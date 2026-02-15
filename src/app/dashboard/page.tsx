import Link from 'next/link';
import { Plus, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Welcome back!</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          What would you like to work on today?
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link
          href="/dashboard/projects/new"
          className="flex items-center gap-4 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700"
        >
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <Plus className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="font-semibold">Create New Project</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Start tracking a new project
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/build-in-public"
          className="flex items-center gap-4 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700"
        >
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <div>
            <h2 className="font-semibold">Build in Public</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Generate progress reports
            </p>
          </div>
        </Link>
      </div>

      {/* Getting Started */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="font-semibold mb-4">Getting Started</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm">
              1
            </div>
            <span className="text-gray-700 dark:text-gray-300">Create your first project</span>
            <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-500 text-sm">
              2
            </div>
            <span className="text-gray-500">Add tasks to your board</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-500 text-sm">
              3
            </div>
            <span className="text-gray-500">Share your progress with Build in Public</span>
          </div>
        </div>
      </div>
    </div>
  );
}
