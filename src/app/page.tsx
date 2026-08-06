"use client";

import { useEffect, useState } from "react";
import { useRouterStore } from "@/lib/stores/router-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { DashboardShell, type NavItem } from "@/components/shared/dashboard-shell";
import { LandingPage } from "@/components/shared/landing-page";
import { AuthPage } from "@/components/shared/auth-page";
// Student
import { StudentDashboard } from "@/components/student/dashboard";
import { StudentProfile } from "@/components/student/profile";
import { StudentAcademic } from "@/components/student/academic";
import { StudentTranscript } from "@/components/student/transcript";
import { StudentRecommendations } from "@/components/student/recommendations";
import { StudentSurvey } from "@/components/student/survey";
import { StudentHistory } from "@/components/student/history";
import { StudentNotifications } from "@/components/student/notifications";
import { StudentChedCompliance } from "@/components/student/ched-compliance";
import { StudentChedAlgorithm } from "@/components/student/ched-algorithm";
// Admin
import { AdminDashboard } from "@/components/admin/dashboard";
import { AdminUsers } from "@/components/admin/users";
import { AdminStudents } from "@/components/admin/students";
import { AdminDataset } from "@/components/admin/dataset";
import { AdminRetrain } from "@/components/admin/retrain";
import { AdminPrograms } from "@/components/admin/programs";
import { AdminLogs } from "@/components/admin/logs";
import { AdminReports } from "@/components/admin/reports";
import {
  LayoutDashboard, User, BookOpen, FileText, Brain, ClipboardList, History, Bell,
  Users, GraduationCap, Database, Cpu, Award, ScrollText, FileDown, Landmark, Calculator,
} from "lucide-react";

const STUDENT_NAV: NavItem[] = [
  { route: "student-dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Overview" },
  { route: "student-profile", label: "My Profile", icon: User, section: "My Record" },
  { route: "student-academic", label: "Academic Info", icon: BookOpen, section: "My Record" },
  { route: "student-transcript", label: "Transcript", icon: FileText, section: "My Record" },
  { route: "student-recommendations", label: "Recommendations", icon: Brain, section: "Guidance" },
  { route: "student-history", label: "History", icon: History, section: "Guidance" },
  { route: "student-ched", label: "CHED Compliance", icon: Landmark, section: "CHED" },
  { route: "student-ched-algorithm", label: "CHED Algorithm", icon: Calculator, section: "CHED" },
  { route: "student-survey", label: "Survey", icon: ClipboardList, section: "Account" },
  { route: "student-notifications", label: "Notifications", icon: Bell, section: "Account" },
];

const ADMIN_NAV: NavItem[] = [
  { route: "admin-dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Overview" },
  { route: "admin-students", label: "Students", icon: GraduationCap, section: "Records" },
  { route: "admin-users", label: "Users", icon: Users, section: "Records" },
  { route: "admin-programs", label: "Programs", icon: Award, section: "Catalog" },
  { route: "admin-dataset", label: "Dataset", icon: Database, section: "Catalog" },
  { route: "admin-retrain", label: "Prediction Model", icon: Cpu, section: "Catalog" },
  { route: "admin-reports", label: "Reports", icon: FileDown, section: "System" },
  { route: "admin-logs", label: "Activity Logs", icon: ScrollText, section: "System" },
];

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "student-dashboard": { title: "Dashboard", subtitle: "Your academic overview and recommendations" },
  "student-profile": { title: "My Profile", subtitle: "Manage your personal information" },
  "student-academic": { title: "Academic Information", subtitle: "Enter your SHS subject grades" },
  "student-transcript": { title: "Transcript", subtitle: "Upload and manage your transcripts" },
  "student-recommendations": { title: "Recommendations", subtitle: "Get personalized college program recommendations" },
  "student-history": { title: "Recommendation History", subtitle: "View all your past recommendations" },
  "student-ched": { title: "CHED Compliance", subtitle: "Alignment with Philippine CHED policies and programs" },
  "student-ched-algorithm": { title: "CHED Algorithm", subtitle: "The 5-stage CHED-framework-derived recommendation methodology" },
  "student-survey": { title: "Feedback Survey", subtitle: "Help us improve PathOptima" },
  "student-notifications": { title: "Notifications", subtitle: "Your recent updates" },
  "admin-dashboard": { title: "Admin Dashboard", subtitle: "System overview and analytics" },
  "admin-users": { title: "User Management", subtitle: "Manage all system users" },
  "admin-students": { title: "Student Records", subtitle: "View student profiles and academics" },
  "admin-dataset": { title: "Dataset Manager", subtitle: "Manage ML training data" },
  "admin-retrain": { title: "Prediction Model", subtitle: "Retrain and monitor the recommendation model" },
  "admin-programs": { title: "College Programs", subtitle: "Manage program catalog" },
  "admin-reports": { title: "Reports", subtitle: "Export system data" },
  "admin-logs": { title: "Activity Logs", subtitle: "System audit trail" },
};

export default function Home() {
  const route = useRouterStore((s) => s.route);
  const user = useAuthStore((s) => s.user);

  // Auth route guards
  const isStudentRoute = route.startsWith("student-");
  const isAdminRoute = route.startsWith("admin-");

  // If trying to access protected route without auth, redirect
  useEffect(() => {
    if ((isStudentRoute || isAdminRoute) && !user) {
      useRouterStore.getState().navigate("login");
    }
    // Role mismatch redirect
    if (isStudentRoute && user?.role === "ADMIN") {
      useRouterStore.getState().navigate("admin-dashboard");
    }
    if (isAdminRoute && user?.role === "STUDENT") {
      useRouterStore.getState().navigate("student-dashboard");
    }
  }, [route, user, isStudentRoute, isAdminRoute]);

  // Landing / Auth pages
  if (route === "landing") return <LandingPage />;
  if (route === "login") return <AuthPage mode="login" />;
  if (route === "register") return <AuthPage mode="register" />;

  // Protected routes - need auth
  if ((isStudentRoute || isAdminRoute) && !user) {
    return <AuthPage mode="login" />;
  }

  // Student routes
  if (isStudentRoute && user?.role === "STUDENT") {
    const meta = TITLES[route] || TITLES["student-dashboard"];
    return (
      <DashboardShell navItems={STUDENT_NAV} title={meta.title} subtitle={meta.subtitle}>
        {renderStudentRoute(route)}
      </DashboardShell>
    );
  }

  // Admin routes
  if (isAdminRoute && user?.role === "ADMIN") {
    const meta = TITLES[route] || TITLES["admin-dashboard"];
    return (
      <DashboardShell navItems={ADMIN_NAV} title={meta.title} subtitle={meta.subtitle}>
        {renderAdminRoute(route)}
      </DashboardShell>
    );
  }

  // Fallback
  return <LandingPage />;
}

function renderStudentRoute(route: string) {
  switch (route) {
    case "student-dashboard": return <StudentDashboard />;
    case "student-profile": return <StudentProfile />;
    case "student-academic": return <StudentAcademic />;
    case "student-transcript": return <StudentTranscript />;
    case "student-recommendations": return <StudentRecommendations />;
    case "student-history": return <StudentHistory />;
    case "student-ched": return <StudentChedCompliance />;
    case "student-ched-algorithm": return <StudentChedAlgorithm />;
    case "student-survey": return <StudentSurvey />;
    case "student-notifications": return <StudentNotifications />;
    default: return <StudentDashboard />;
  }
}

function renderAdminRoute(route: string) {
  switch (route) {
    case "admin-dashboard": return <AdminDashboard />;
    case "admin-users": return <AdminUsers />;
    case "admin-students": return <AdminStudents />;
    case "admin-dataset": return <AdminDataset />;
    case "admin-retrain": return <AdminRetrain />;
    case "admin-programs": return <AdminPrograms />;
    case "admin-reports": return <AdminReports />;
    case "admin-logs": return <AdminLogs />;
    default: return <AdminDashboard />;
  }
}
