"use client";

import { create } from "zustand";

export type Route =
  | "landing"
  | "login"
  | "register"
  // student
  | "student-dashboard"
  | "student-profile"
  | "student-academic"
  | "student-transcript"
  | "student-recommendations"
  | "student-survey"
  | "student-history"
  | "student-notifications"
  | "student-ched"
  | "student-ched-algorithm"
  // admin
  | "admin-dashboard"
  | "admin-users"
  | "admin-students"
  | "admin-dataset"
  | "admin-retrain"
  | "admin-programs"
  | "admin-logs"
  | "admin-reports"
  | "admin-analytics"
  | "admin-surveys";

type RouterState = {
  route: Route;
  params: Record<string, any>;
  navigate: (route: Route, params?: Record<string, any>) => void;
};

export const useRouterStore = create<RouterState>((set) => ({
  route: "landing",
  params: {},
  navigate: (route, params = {}) => {
    set({ route, params });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },
}));
