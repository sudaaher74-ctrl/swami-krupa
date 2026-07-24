"use client";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { User, Lock, Building2, Bell } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: "My Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "company", label: "Company Settings", icon: Building2 },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500">Manage your account and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1 space-y-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === t.id
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                  : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800/50"
              }`}
            >
              <t.icon className={`w-5 h-5 ${activeTab === t.id ? "text-blue-600" : "text-slate-400"}`} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-800 min-h-[400px]">
            
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profile Information</h3>
                  <p className="text-sm text-slate-500">Update your personal details here.</p>
                </div>
                
                <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-gray-800">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-500/20">
                    {user?.name?.slice(0, 2).toUpperCase() || "U"}
                  </div>
                  <div>
                    <button className="px-4 py-2 bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors">
                      Change Avatar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-gray-300">Full Name</label>
                    <input defaultValue={user?.name} className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-gray-300">Email Address</label>
                    <input disabled defaultValue={user?.email} className="w-full px-3.5 py-2.5 text-sm bg-slate-100 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700 rounded-xl text-slate-500 cursor-not-allowed" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700 dark:text-gray-300">Role</label>
                    <input disabled defaultValue={user?.role} className="w-full px-3.5 py-2.5 text-sm bg-slate-100 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700 rounded-xl text-slate-500 capitalize cursor-not-allowed" />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm shadow-blue-500/20">
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab !== "profile" && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 pt-12">
                <div className="w-16 h-16 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tabs.find(t => t.id === activeTab)?.label}</h3>
                  <p className="text-sm text-slate-500 max-w-xs mt-1">This section is currently under development. Please check back later.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
