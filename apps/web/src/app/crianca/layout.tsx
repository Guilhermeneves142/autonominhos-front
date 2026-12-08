import { ChildShell } from "@/components/shells/child-shell";

export default function ChildLayout({ children }: LayoutProps<"/crianca">) {
  return <ChildShell>{children}</ChildShell>;
}
