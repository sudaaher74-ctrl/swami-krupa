"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950">
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main content */}
      <motion.div
        animate={{ marginLeft: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="min-h-screen flex flex-col lg:ml-0 transition-none"
        style={{ marginLeft: 0 }}
      >
        {/* On desktop, apply margin; on mobile sidebar is overlay */}
        <div
          className={cn(
            "min-h-screen flex flex-col",
            "lg:transition-all lg:duration-300",
            isCollapsed ? "lg:ml-[72px]" : "lg:ml-[260px]"
          )}
        >
          <Header onMenuClick={() => setIsSidebarOpen(true)} />
          <main className="flex-1 p-4 md:p-6 animate-fade-in-up">
            {children}
          </main>
        </div>
      </motion.div>
    </div>
  );
}
