import React from "react";
import { BarChart3 } from "lucide-react";
import { Toaster } from "sonner";
import { EduConnectProvider, useEduConnect } from "@/src/lib/store";
import { Sidebar } from "@/src/components/layout/Sidebar";
import { TopNavbar } from "@/src/components/layout/TopNavbar";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { DashboardPage } from "@/src/pages/DashboardPage";
import { LearnersPage } from "@/src/pages/LearnersPage";
import { TeachersPage } from "@/src/pages/TeachersPage";
import { AttendancePage } from "@/src/pages/AttendancePage";
import { MarksPage } from "@/src/pages/MarksPage";
import { ParentPortalPage } from "@/src/pages/ParentPortalPage";
import { ReportsPage } from "@/src/pages/ReportsPage";
import {
  ClassesPage,
  SubjectsPage,
} from "@/src/pages/ClassesSubjectsPages";
import {
  NotificationsPage,
  SettingsPage,
} from "@/src/pages/NotificationsSettingsPages";

function EduConnectShell() {
  const {
    activePage,
    setActivePage,
    darkMode,
    isLoggedOut,
    setIsLoggedOut,
    setUserRole,
  } = useEduConnect();

  if (isLoggedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <Card className="w-full max-w-md p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                EduConnect
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                School Management &amp; Parent Communication
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-white">
              Signed out
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a workspace role to sign back into Oakridge Secondary School.
            </p>
          </div>

          <div className="space-y-2.5">
            <Button
              className="w-full"
              onClick={() => {
                setUserRole("Principal");
                setActivePage("dashboard");
                setIsLoggedOut(false);
              }}
            >
              Sign in as Principal
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setUserRole("Teacher");
                setActivePage("attendance");
                setIsLoggedOut(false);
              }}
            >
              Sign in as Teacher
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setUserRole("Parent");
                setActivePage("parents");
                setIsLoggedOut(false);
              }}
            >
              Sign in as Parent
            </Button>
          </div>
        </Card>
        <Toaster theme={darkMode ? "dark" : "light"} position="bottom-right" />
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage />;
      case "learners":
        return <LearnersPage />;
      case "teachers":
        return <TeachersPage />;
      case "classes":
        return <ClassesPage />;
      case "subjects":
        return <SubjectsPage />;
      case "attendance":
        return <AttendancePage />;
      case "marks":
        return <MarksPage />;
      case "reports":
        return <ReportsPage />;
      case "notifications":
        return <NotificationsPage />;
      case "parents":
        return <ParentPortalPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1440px]">{renderPage()}</div>
        </main>
      </div>
      <Toaster theme={darkMode ? "dark" : "light"} position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <EduConnectProvider>
      <EduConnectShell />
    </EduConnectProvider>
  );
}
