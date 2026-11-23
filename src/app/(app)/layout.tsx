import { AppColumn } from "@/components/AppColumn";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppColumn>{children}</AppColumn>;
}
