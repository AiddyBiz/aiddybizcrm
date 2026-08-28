import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Shield, Users, Building2, TrendingUp, IndianRupee } from "lucide-react";

import { MobileShell } from "@/components/mobile-shell";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { FEATURES, type FeatureKey } from "@/lib/features";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/super-admin")({
  head: () => ({
    meta: [
      { title: "Global Analytics — AiddyBiz Super Admin" },
      { name: "description", content: "Platform-wide workspace analytics and per-tenant feature flags for AiddyBiz CRM." },
      { property: "og:title", content: "Global Analytics — AiddyBiz Super Admin" },
      { property: "og:description", content: "Platform-wide workspace analytics and per-tenant feature flags." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SuperAdminPage,
});

type WorkspaceRow = { id: string; name: string; created_at: string };
type FlagMap = Record<string, Record<FeatureKey, boolean>>;

const DEMO_WORKSPACES: WorkspaceRow[] = [
  { id: "demo-1", name: "Skyline Realty (Pune)", created_at: "2026-01-12T09:00:00Z" },
  { id: "demo-2", name: "Sunrise Developers", created_at: "2026-02-04T09:00:00Z" },
  { id: "demo-3", name: "Metro Homes Mumbai", created_at: "2026-03-21T09:00:00Z" },
];
const DEMO_COUNTS: Record<string, number> = { "demo-1": 8, "demo-2": 5, "demo-3": 12 };

const allOn = () => Object.fromEntries(FEATURES.map((f) => [f.key, true])) as Record<FeatureKey, boolean>;

function SuperAdminPage() {
  const { profile, isLoading } = useAuth();
  const [workspaces, setWorkspaces] = useState<WorkspaceRow[]>([]);
  const [flags, setFlags] = useState<FlagMap>({});
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.role !== "SUPER_ADMIN") return;
    (async () => {
      const [{ data: ws }, { data: ff }, { data: pf }] = await Promise.all([
        supabase.from("workspaces").select("id, name, created_at").order("created_at", { ascending: false }),
        supabase.from("workspace_features").select("workspace_id, feature_key, enabled"),
        supabase.from("profiles").select("workspace_id"),
      ]);

      const rows = ((ws as WorkspaceRow[]) ?? []);
      const demo = rows.length === 0;
      setIsDemo(demo);
      const list = demo ? DEMO_WORKSPACES : rows;
      setWorkspaces(list);

      const map: FlagMap = {};
      list.forEach((w) => { map[w.id] = allOn(); });
      (ff ?? []).forEach((r: { workspace_id: string; feature_key: string; enabled: boolean }) => {
        if (map[r.workspace_id] && r.feature_key in map[r.workspace_id]) {
          map[r.workspace_id][r.feature_key as FeatureKey] = r.enabled;
        }
      });
      setFlags(map);

      if (demo) {
        setMemberCounts(DEMO_COUNTS);
      } else {
        const counts: Record<string, number> = {};
        (pf ?? []).forEach((p: { workspace_id: string | null }) => {
          if (p.workspace_id) counts[p.workspace_id] = (counts[p.workspace_id] ?? 0) + 1;
        });
        setMemberCounts(counts);
      }
      setLoading(false);
    })();
  }, [profile?.role]);

  if (isLoading) {
    return <MobileShell title="Global Analytics"><div className="p-6 text-sm text-slate-500">Loading…</div></MobileShell>;
  }
  if (!profile || profile.role !== "SUPER_ADMIN") return <Navigate to="/dashboard" replace />;

  const toggleFeature = async (workspaceId: string, key: FeatureKey) => {
    const current = flags[workspaceId]?.[key] ?? true;
    const next = !current;
    setFlags((f) => ({ ...f, [workspaceId]: { ...f[workspaceId], [key]: next } }));
    if (isDemo || workspaceId.startsWith("demo-")) {
      toast.success(`${next ? "Enabled" : "Disabled"} ${key} (demo)`);
      return;
    }
    const { error } = await supabase
      .from("workspace_features")
      .upsert({ workspace_id: workspaceId, feature_key: key, enabled: next }, { onConflict: "workspace_id,feature_key" });
    if (error) {
      toast.error("Could not update flag");
      setFlags((f) => ({ ...f, [workspaceId]: { ...f[workspaceId], [key]: current } }));
    } else {
      toast.success(`${next ? "Enabled" : "Disabled"} ${key}`);
    }
  };

  const totalMembers = Object.values(memberCounts).reduce((a, b) => a + b, 0);
  const activeFlags = Object.values(flags).reduce(
    (sum, m) => sum + Object.values(m).filter(Boolean).length, 0,
  );
  const flagCapacity = Math.max(workspaces.length * FEATURES.length, 1);

  return (
    <MobileShell title="Global Analytics">
      <div className="space-y-4 p-4">
        <Card className="border-indigo-200 bg-indigo-50/70">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2 text-indigo-700">
              <Shield className="h-4 w-4" />
              <CardTitle className="text-xs font-semibold uppercase tracking-wider">Platform owner</CardTitle>
            </div>
            <CardDescription className="text-slate-700">
              Every tenant on AiddyBiz, at a glance. Toggle modules per workspace.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Stat icon={Building2} label="Workspaces" value={String(workspaces.length)} />
          <Stat icon={Users} label="Total members" value={String(totalMembers)} />
          <Stat icon={TrendingUp} label="Active modules" value={`${activeFlags}/${flagCapacity}`} />
          <Stat icon={IndianRupee} label="MRR (demo)" value={`₹${(workspaces.length * 4999).toLocaleString("en-IN")}`} />
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Module adoption</CardTitle>
            <CardDescription>Share of workspaces with each module enabled</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {FEATURES.map((f) => {
              const on = workspaces.filter((w) => flags[w.id]?.[f.key] ?? true).length;
              const pct = workspaces.length ? Math.round((on / workspaces.length) * 100) : 0;
              return (
                <div key={f.key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{f.label}</span>
                    <span className="text-slate-500">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-1.5" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        {loading ? (
          <p className="text-sm text-slate-500">Loading workspaces…</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Workspaces</h2>
              {isDemo && <Badge variant="secondary">Demo data</Badge>}
            </div>
            {workspaces.map((w) => (
              <Card key={w.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-sm">{w.name}</CardTitle>
                      <CardDescription>
                        {memberCounts[w.id] ?? 0} member{(memberCounts[w.id] ?? 0) === 1 ? "" : "s"} · created{" "}
                        {new Date(w.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-3 pt-4">
                  {FEATURES.map((f) => {
                    const on = flags[w.id]?.[f.key] ?? true;
                    return (
                      <div key={f.key} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800">{f.label}</p>
                          <p className="truncate text-xs text-slate-500">{f.desc}</p>
                        </div>
                        <Switch checked={on} onCheckedChange={() => toggleFeature(w.id, f.key)} aria-label={f.label} />
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-center gap-2 text-slate-500">
          <Icon className="h-4 w-4" />
          <span className="text-xs">{label}</span>
        </div>
        <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  );
}
