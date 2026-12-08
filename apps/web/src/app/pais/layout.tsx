import { ParentShell } from "@/components/shells/parent-shell";

export default function ParentLayout({ children }: LayoutProps<"/pais">) {
  return <ParentShell>{children}</ParentShell>;
}
