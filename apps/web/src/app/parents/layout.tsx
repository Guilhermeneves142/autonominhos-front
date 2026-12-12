import { ParentShell } from "@/components/shells/parent-shell";

export default function ParentLayout({ children }: LayoutProps<"/parents">) {
  return <ParentShell>{children}</ParentShell>;
}
