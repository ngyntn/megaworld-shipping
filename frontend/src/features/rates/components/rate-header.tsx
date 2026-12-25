"use client";
import type { ComponentProps } from "react";
import { AdminHeader } from "@/components/layout/admin-header";
import { useRateNavigation } from "../hooks/use-rate-navigation";

export function RateHeader(props: Omit<ComponentProps<typeof AdminHeader>, "onSearch">) {
  const { navigate } = useRateNavigation();
  return <AdminHeader {...props} onSearch={navigate} />;
}
