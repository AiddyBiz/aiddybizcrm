import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserPlus, Mail, Trash2 } from "lucide-react";

import { MobileShell } from "@/components/mobile-shell";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AGENT_PERMISSIONS, type PermissionKey } from "@/lib/features";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/team")({
  head: () => ({
    meta: [
      { title: "Team Management — AiddyBiz CRM" },
      { name: "description", content: "Invite agents and manage granular permissions for your AiddyBiz workspace." },
      { property: "og:title", content: "Team Management — AiddyBiz CRM" },
      { property: "og:description", content: "Invite agents and manage granular permissions for your workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TeamPage,
});

type Member = { id: string; full_name: string | null; role: string };
type Invite = { id: string; email: string; status: string; created_at: string };
type PermMap = Record<string, Record<PermissionKey, boolean>>;

const DEMO_MEMBERS: Member[] = [
  { id: "demo-a", full_name: "Rahul Sharma", role: "WORKSPACE_ADMIN" },
  { id: "demo-b", full_name: "Priya Nair", role: "AGENT" },
  { id: "demo-c", full_name: "Amit Verma", role: "AGENT" },
  { id: "demo-d", full_name: "Sneha Patil", role: "AGENT" },
];

const initials = (name: string | null) =>
  (name ?? "U").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

function TeamPage() {
  const { profile, workspace, isLoading } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [perms, setPerms] = useState<PermMap>({});
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  const canAccess = profile?.role === "WORKSPACE_ADMIN" || profile?.role === "SUPER_ADMIN";

  useEffect(() => {
    if (!canAccess) return;
    (async () => {
      if (!workspace?.id) {
        setIsDemo(true);
        setMembers(DEMO_MEMBERS);
        setPerms(Object.fromEntries(DEMO_MEMBERS.map((m) => [
          m.id,
          Object.fromEntries(AGENT_PERMISSIONS.map((p) => [p.key, false])) as Record<PermissionKey, boolean>,
        ])));
        return;
      }
      const [{ data: mm }, { data: iv }, { data: pp }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, role").eq("workspace_id", workspace.id),
        supabase.from("workspace_invitations").select("id, email, status, created_at").eq("workspace_id", workspace.id).order("created_at", { ascending: false }),
        supabase.from("agent_permissions").select("user_id, permission_key, enabled").eq("workspace_id", workspace.id),
      ]);
      const rows = (mm as Member[]) ?? [];
      const demo = rows.length === 0;
      setIsDemo(demo);
      const list = demo ? DEMO_MEMBERS : rows;
      setMembers(list);
      setInvites((iv as Invite[]) ?? []);
      const map: PermMap = {};
      list.forEach((m) => {
        map[m.id] = Object.fromEntries(AGENT_PERMISSIONS.map((p) => [p.key, false])) as Record<PermissionKey, boolean>;
      });
      (pp ?? []).forEach((r: { user_id: string; permission_key: string; enabled: boolean }) => {
        if (map[r.user_id] && r.permission_key in map[r.user_id]) {
          map[r.user_id][r.permission_key as PermissionKey] = r.enabled;
        }
      });
      setPerms(map);
    })();
  }, [canAccess, workspace?.id]);

  if (isLoading) {
    return <MobileShell title="Team Management"><div className="p-6 text-sm text-slate-500">Loading…</div></MobileShell>;
  }
  if (!canAccess) return <Navigate to="/dashboard" replace />;

  const invite = async () => {
    if (!email.trim()) return;
    if (!workspace?.id || isDemo) {
      setInvites((prev) => [
        { id: `demo-${Date.now()}`, email: email.trim().toLowerCase(), status: "PENDING", created_at: new Date().toISOString() },
        ...prev,
      ]);
      toast.success(`Invitation sent to ${email} (demo)`);
      setEmail("");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("workspace_invitations").insert({
      workspace_id: workspace.id,
      email: email.trim().toLowerCase(),
      role: "AGENT",
      invited_by: profile?.id,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Invitation sent to ${email}`);
    setEmail("");
    const { data: iv } = await supabase.from("workspace_invitations").select("id, email, status, created_at").eq("workspace_id", workspace.id).order("created_at", { ascending: false });
    setInvites((iv as Invite[]) ?? []);
  };

  const revoke = async (id: string) => {
    if (!id.startsWith("demo-")) {
      const { error } = await supabase.from("workspace_invitations").delete().eq("id", id);
      if (error) { toast.error(error.message); return; }
    }
    setInvites((prev) => prev.filter((i) => i.id !== id));
    toast.success("Invitation revoked");
  };

  const togglePerm = async (userId: string, key: PermissionKey) => {
    const cur = perms[userId]?.[key] ?? false;
    const next = !cur;
    setPerms((p) => ({ ...p, [userId]: { ...p[userId], [key]: next } }));
    if (!workspace?.id || userId.startsWith("demo-")) return;
    const { error } = await supabase
      .from("agent_permissions")
      .upsert({ user_id: userId, workspace_id: workspace.id, permission_key: key, enabled: next }, { onConflict: "user_id,permission_key" });
    if (error) {
      toast.error(error.message);
      setPerms((p) => ({ ...p, [userId]: { ...p[userId], [key]: cur } }));
    }
  };

  return (
    <MobileShell title="Team Management">
      <div className="space-y-5 p-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <UserPlus className="h-4 w-4 text-indigo-600" />Invite an agent
            </CardTitle>
            <CardDescription>They receive access to leads assigned to them.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agent@example.com"
                  className="pl-9"
                />
              </div>
              <Button onClick={invite} disabled={busy || !email.trim()}>Send</Button>
            </div>

            {invites.length > 0 && (
              <ul className="space-y-2">
                {invites.map((i) => (
                  <li key={i.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{i.email}</p>
                      <p className="text-xs text-slate-500">{i.status.toLowerCase()} · {new Date(i.created_at).toLocaleDateString()}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => revoke(i.id)} aria-label="Revoke invitation">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Members & permissions</h2>
            {isDemo && <Badge variant="secondary">Demo data</Badge>}
          </div>
          {members.map((m) => (
            <Card key={m.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-indigo-50 text-xs font-semibold text-indigo-700">{initials(m.full_name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-sm">{m.full_name ?? "Unnamed"}</CardTitle>
                    <CardDescription>{m.role.replace("_", " ").toLowerCase()}</CardDescription>
                  </div>
                  <Badge variant={m.role === "AGENT" ? "outline" : "default"}>{m.role === "AGENT" ? "Agent" : "Admin"}</Badge>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="pt-4">
                {m.role === "AGENT" ? (
                  <div className="space-y-3">
                    {AGENT_PERMISSIONS.map((p) => (
                      <div key={p.key} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800">{p.label}</p>
                          <p className="truncate text-xs text-slate-500">{p.desc}</p>
                        </div>
                        <Switch
                          checked={perms[m.id]?.[p.key] ?? false}
                          onCheckedChange={() => togglePerm(m.id, p.key)}
                          aria-label={p.label}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Admins have full access.</p>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </MobileShell>
  );
}
