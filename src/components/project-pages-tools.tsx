import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Building2, Check, ChevronDown, ChevronUp, Copy, ExternalLink, FileText, ImagePlus, Link2, MapPin, MessageCircle, Pencil, Plus, Send, Trash2, TrendingUp, X } from "lucide-react";
import { LEADS } from "@/lib/leads-data";
import {
  createTrackedProjectShare,
  getProjectInsights,
  PROJECT_DATA_EVENT,
  type Project,
  type ProjectInsights,
  type ProjectCTA,
} from "@/lib/project-pages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

export function ProjectPageBuilder({
  project,
  onClose,
  onSave,
}: {
  project: Project;
  onClose: () => void;
  onSave: (project: Project) => void;
}) {
  const [draft, setDraft] = useState<Project>(project);
  const [galleryDraft, setGalleryDraft] = useState(project.galleryUrls.join("\n"));
  const [amenitiesDraft, setAmenitiesDraft] = useState(project.amenities.join("\n"));

  useEffect(() => {
    setDraft(project);
    setGalleryDraft(project.galleryUrls.join("\n"));
    setAmenitiesDraft(project.amenities.join("\n"));
  }, [project]);

  function setField<K extends keyof Project>(key: K, value: Project[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateCTA(index: number, patch: Partial<ProjectCTA>) {
    setField("ctas", draft.ctas.map((cta, itemIndex) => itemIndex === index ? { ...cta, ...patch } : cta));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      ...draft,
      galleryUrls: galleryDraft.split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
      amenities: amenitiesDraft.split(/\r?\n/).map((amenity) => amenity.trim()).filter(Boolean),
    });
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto rounded-2xl p-0">
        <form onSubmit={submit}>
          <DialogHeader className="sticky top-0 z-10 border-b bg-background/95 px-5 py-4 text-left backdrop-blur">
            <div className="flex items-start gap-3 pr-7">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Pencil className="h-5 w-5" /></span>
              <div className="min-w-0">
                <DialogTitle className="text-lg">Edit project page</DialogTitle>
                <DialogDescription className="mt-1">Shape the public brochure clients will see for {project.name}.</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6 p-5">
            <section className="space-y-4">
              <div>
                <p className="text-sm font-semibold">Page essentials</p>
                <p className="mt-1 text-xs text-muted-foreground">The details shown first when a client opens your link.</p>
              </div>
              <Field label="Headline" htmlFor="project-headline"><Input id="project-headline" value={draft.headline} onChange={(event) => setField("headline", event.target.value)} placeholder="A home that feels like yours" required /></Field>
              <Field label="Description" htmlFor="project-description"><Textarea id="project-description" rows={4} value={draft.description ?? ""} onChange={(event) => setField("description", event.target.value)} placeholder="Describe the project, neighbourhood, and what makes it special…" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Price range" htmlFor="project-price"><Input id="project-price" value={draft.price} onChange={(event) => setField("price", event.target.value)} placeholder="₹ 80L – 1.2 Cr" /></Field>
                <Field label="Project configuration" htmlFor="project-configuration"><Input id="project-configuration" value={draft.config} onChange={(event) => setField("config", event.target.value)} placeholder="2, 3 BHK" /></Field>
              </div>
            </section>

            <section className="space-y-4 border-t pt-5">
              <div>
                <p className="text-sm font-semibold">Photos & location</p>
                <p className="mt-1 text-xs text-muted-foreground">Use one image URL per line. The first photo is the brochure cover.</p>
              </div>
              <Field label="Photo gallery URLs" htmlFor="project-gallery"><Textarea id="project-gallery" rows={4} value={galleryDraft} onChange={(event) => setGalleryDraft(event.target.value)} placeholder="https://…/cover.jpg\nhttps://…/living-room.jpg" /></Field>
              <Field label="Google Maps location link" htmlFor="project-map"><Input id="project-map" type="url" value={draft.mapEmbed ?? ""} onChange={(event) => setField("mapEmbed", event.target.value)} placeholder="https://maps.google.com/?q=…" /></Field>
            </section>

            <section className="space-y-4 border-t pt-5">
              <div>
                <p className="text-sm font-semibold">What clients get</p>
                <p className="mt-1 text-xs text-muted-foreground">List amenities one per line and add an optional brochure PDF link.</p>
              </div>
              <Field label="Amenities" htmlFor="project-amenities"><Textarea id="project-amenities" rows={4} value={amenitiesDraft} onChange={(event) => setAmenitiesDraft(event.target.value)} placeholder="Clubhouse\nLandscaped gardens\n24/7 security" /></Field>
              <Field label="Brochure PDF link" htmlFor="project-brochure"><Input id="project-brochure" type="url" value={draft.brochureUrl ?? ""} onChange={(event) => setField("brochureUrl", event.target.value)} placeholder="https://…/project-brochure.pdf" /></Field>
              <Field label="YouTube video URL" htmlFor="project-video"><Input id="project-video" type="url" value={draft.youtubeUrl ?? ""} onChange={(event) => setField("youtubeUrl", event.target.value)} placeholder="https://youtu.be/…" /></Field>
            </section>

            <section className="space-y-3 border-t pt-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Quick actions</p>
                  <p className="mt-1 text-xs text-muted-foreground">Optional links shown on the public page.</p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => setField("ctas", [...draft.ctas, { id: crypto.randomUUID(), label: "Book a visit", url: "https://" }])}><Plus /> Add link</Button>
              </div>
              {draft.ctas.map((cta, index) => (
                <div key={cta.id} className="grid gap-2 rounded-xl border bg-muted/30 p-3 sm:grid-cols-[1fr_1.2fr_auto]">
                  <Input aria-label="Action label" value={cta.label} onChange={(event) => updateCTA(index, { label: event.target.value })} placeholder="Button label" />
                  <Input aria-label="Action link" value={cta.url} onChange={(event) => updateCTA(index, { url: event.target.value })} placeholder="https://…" />
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove action" onClick={() => setField("ctas", draft.ctas.filter((_, itemIndex) => itemIndex !== index))}><Trash2 /></Button>
                </div>
              ))}
            </section>
          </div>

          <DialogFooter className="sticky bottom-0 flex-row gap-2 border-t bg-background/95 p-4 backdrop-blur sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save project page</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ShareProjectModal({
  project,
  agentName,
  agentPhone,
  onClose,
}: {
  project: Project;
  agentName: string;
  agentPhone: string;
  onClose: () => void;
}) {
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [trackedUrl, setTrackedUrl] = useState("");
  const [trackedPhone, setTrackedPhone] = useState("");

  function generateLink() {
    const lead = LEADS.find((item) => item.id === selectedLeadId);
    if (!lead) {
      toast.error("Choose a lead first");
      return;
    }
    const share = createTrackedProjectShare(project, lead.id, agentName, agentPhone);
    if (!share) return;
    const link = `${window.location.origin}/p/${project.slug}?lead=${encodeURIComponent(share.leadSlug)}&share=${encodeURIComponent(share.id)}`;
    setTrackedUrl(link);
    setTrackedPhone(lead.phone);
    toast.success(`Tracked link ready for ${lead.name}`);
  }

  async function copyLink() {
    if (!trackedUrl) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(trackedUrl);
      } else {
        const temporaryInput = document.createElement("textarea");
        temporaryInput.value = trackedUrl;
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";
        document.body.appendChild(temporaryInput);
        temporaryInput.select();
        const copied = document.execCommand("copy");
        temporaryInput.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      toast.success("Project link copied");
    } catch {
      toast.error("Could not copy the link. You can still select and copy it.");
    }
  }

  function shareOnWhatsApp() {
    if (!trackedUrl) return;
    const lead = LEADS.find((item) => item.id === selectedLeadId);
    const message = `Hi${lead ? ` ${lead.name}` : ""}, take a look at ${project.name}: ${trackedUrl}`;
    const digits = trackedPhone.replace(/[^\d]/g, "");
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1rem)] max-w-lg overflow-y-auto rounded-2xl">
        <DialogHeader className="pr-7 text-left">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Send className="h-5 w-5" /></span>
            <div><DialogTitle>Share with a lead</DialogTitle><DialogDescription className="mt-1">Create an individual link for {project.name} and see when it gets opened.</DialogDescription></div>
          </div>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="share-lead">Choose a lead</Label>
            <Select value={selectedLeadId} onValueChange={(value) => { setSelectedLeadId(value); setTrackedUrl(""); }}>
              <SelectTrigger id="share-lead" aria-label="Choose a lead"><SelectValue placeholder="Select from your leads" /></SelectTrigger>
              <SelectContent>
                {LEADS.map((lead) => <SelectItem key={lead.id} value={lead.id}>{lead.name} · {lead.project}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {trackedUrl ? (
            <Card className="border-primary/20 bg-primary/5 shadow-none">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold"><Check className="h-4 w-4 text-primary" /> Link ready to share</div>
                <Input aria-label="Tracked project link" readOnly value={trackedUrl} className="bg-background text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={copyLink}><Copy /> Copy link</Button>
                  <Button onClick={shareOnWhatsApp}><MessageCircle /> WhatsApp</Button>
                </div>
                <p className="text-xs text-muted-foreground">Every visit from this link is connected to the selected lead.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="rounded-xl border border-dashed p-5 text-center">
              <Link2 className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">A personal project link</p>
              <p className="mt-1 text-xs text-muted-foreground">Choose a lead to create a unique link and start tracking visits.</p>
            </div>
          )}
        </div>
        <DialogFooter className="flex-row gap-2 sm:justify-between">
          <Button type="button" variant="outline" onClick={onClose}>Close</Button>
          <Button type="button" onClick={generateLink} disabled={!selectedLeadId}><Link2 /> Generate tracked link</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ProjectInsightsModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const [insights, setInsights] = useState<ProjectInsights>(() => getProjectInsights(project.id));
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setInsights(getProjectInsights(project.id));
    window.addEventListener(PROJECT_DATA_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(PROJECT_DATA_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [project.id]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-4xl overflow-y-auto rounded-2xl">
        <DialogHeader className="pr-7 text-left">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><TrendingUp className="h-5 w-5" /></span>
            <div><DialogTitle>Client insights</DialogTitle><DialogDescription className="mt-1">Engagement with the {project.name} project page.</DialogDescription></div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <InsightCard label="Total shares" value={insights.totalShares} icon={<Send />} />
          <InsightCard label="Total views" value={insights.totalViews} icon={<ExternalLink />} />
          <InsightCard label="Seen" value={insights.seenShares} icon={<Check />} tone="positive" />
          <InsightCard label="Unseen" value={insights.unseenShares} icon={<ChevronDown />} tone="muted" />
        </div>

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div><h3 className="text-sm font-semibold">Client activity</h3><p className="mt-1 text-xs text-muted-foreground">Open a row to see the exact visit times.</p></div>
            <Badge variant="secondary" className="shrink-0">Demo tracking</Badge>
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <Table className="min-w-[700px]">
              <TableHeader><TableRow><TableHead>Lead name</TableHead><TableHead>Total views</TableHead><TableHead>Total time spent</TableHead><TableHead>Last viewed</TableHead><TableHead className="w-24 text-right">Visits</TableHead></TableRow></TableHeader>
              <TableBody>
                {insights.clients.map((client) => (
                  <ActivityRows key={client.leadId} client={client} expanded={expandedLeadId === client.leadId} onToggle={() => setExpandedLeadId((current) => current === client.leadId ? null : client.leadId)} />
                ))}
                {insights.clients.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">No tracked client links yet. Share a project page to start collecting activity.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </section>
        <DialogFooter><Button variant="outline" onClick={onClose}>Done</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={htmlFor}>{label}</Label>{children}</div>;
}

function InsightCard({ label, value, icon, tone = "default" }: { label: string; value: number; icon: React.ReactNode; tone?: "default" | "positive" | "muted" }) {
  const toneClass = tone === "positive" ? "text-primary" : tone === "muted" ? "text-muted-foreground" : "text-foreground";
  return <Card className="shadow-none"><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between gap-2 text-muted-foreground"><span className="truncate text-xs">{label}</span><span className={`shrink-0 [&_svg]:h-4 [&_svg]:w-4 ${toneClass}`}>{icon}</span></div><p className={`mt-2 text-2xl font-semibold tracking-tight ${toneClass}`}>{value}</p></CardContent></Card>;
}

function ActivityRows({ client, expanded, onToggle }: { client: ProjectInsights["clients"][number]; expanded: boolean; onToggle: () => void }) {
  return <>
    <TableRow>
      <TableCell className="font-medium">{client.leadName}</TableCell>
      <TableCell><Badge variant="secondary">{client.totalViews} {client.totalViews === 1 ? "view" : "views"}</Badge></TableCell>
      <TableCell>{formatDuration(client.timeSpentSeconds)}</TableCell>
      <TableCell className="text-muted-foreground">{client.lastViewedAt ? formatTimestamp(client.lastViewedAt) : "Not viewed yet"}</TableCell>
      <TableCell className="text-right"><Button variant="ghost" size="sm" aria-expanded={expanded} onClick={onToggle}>{expanded ? "Hide" : "View"}{expanded ? <ChevronUp /> : <ChevronDown />}</Button></TableCell>
    </TableRow>
    {expanded && <TableRow><TableCell colSpan={5} className="bg-muted/30 p-0">
      <div className="space-y-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Visit log</p>
        {client.visits.length ? client.visits.map((visit) => <div key={visit.id} className="flex items-center justify-between gap-4 rounded-lg bg-background px-3 py-2 text-xs"><span>{formatTimestamp(visit.viewedAt)}</span><span className="shrink-0 text-muted-foreground">{formatDuration(visit.durationSeconds)} on page</span></div>) : <p className="text-xs text-muted-foreground">This lead has not opened the link yet.</p>}
      </div>
    </TableCell></TableRow>}
  </>;
}

function formatDuration(seconds: number) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  return `${minutes}m ${String(safeSeconds % 60).padStart(2, "0")}s`;
}

function formatTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}