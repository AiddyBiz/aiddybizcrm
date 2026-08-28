import { ShieldCheck } from "lucide-react";
import { useAuth, type AppRole } from "@/lib/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES: { value: AppRole; label: string }[] = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "WORKSPACE_ADMIN", label: "Workspace Admin" },
  { value: "AGENT", label: "Agent" },
];

/** Preview-only switcher that overrides the current user's role for demos. */
export function RoleSwitcher({ className }: { className?: string }) {
  const { profile, demoRole, setDemoRole } = useAuth();
  const current = (demoRole ?? profile?.role ?? "AGENT") as AppRole;

  return (
    <Select value={current} onValueChange={(v) => setDemoRole(v as AppRole)}>
      <SelectTrigger
        className={
          "h-9 w-[132px] gap-1 border-indigo-200 bg-indigo-50 px-2 text-xs font-semibold text-indigo-700 " +
          (className ?? "")
        }
        aria-label="Demo role switcher"
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {ROLES.map((r) => (
          <SelectItem key={r.value} value={r.value} className="text-xs">
            {r.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
