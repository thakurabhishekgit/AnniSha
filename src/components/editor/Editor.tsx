"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { SiteConfig } from "@/config/site";
import { validateConfig } from "@/lib/validate";
import { Card, Field, ListEditor, PhotoInput, Toggle, TokenHelp } from "./fields";

type Status = { kind: "idle" | "saving" | "saved" | "error"; msg?: string; url?: string };

const SECTIONS = [
  ["basics", "Names & date"],
  ["intro", "Intro envelope"],
  ["hero", "Hero"],
  ["photos", "Memory photos"],
  ["then-now", "Then & Now"],
  ["timeline", "Love story"],
  ["reasons", "Reasons"],
  ["letter", "Letter"],
  ["wishes", "Wishes"],
  ["finale", "Finale & footer"],
  ["json", "Raw JSON"],
] as const;

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

function Login({ onLogin, error, loading }: { onLogin: (pw: string) => void; error: string; loading: boolean }) {
  const [pw, setPw] = useState("");
  return (
    <main className="grid min-h-svh place-items-center px-5">
      <motion.form
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={(e) => {
          e.preventDefault();
          onLogin(pw);
        }}
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-xl"
      >
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_35%,#f6d17a,#b0832a)] text-2xl text-[#7a1f3a]">♥</div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-cream">Site editor</h1>
        <p className="mt-1 text-sm text-muted">Enter the edit password to continue.</p>
        <input
          type="password"
          autoFocus
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Password"
          className="mt-6 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-cream outline-none focus:border-gold/60"
        />
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}
        <button type="submit" disabled={!pw || loading} className="btn-gold mt-6 w-full justify-center disabled:opacity-60">
          {loading ? "Checking…" : "Unlock"}
        </button>
      </motion.form>
    </main>
  );
}

function RawJson({ data, onApply }: { data: SiteConfig; onApply: (d: SiteConfig) => void }) {
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => setText(JSON.stringify(data, null, 2)), [data]);
  return (
    <>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        rows={18}
        className="w-full rounded-xl border border-white/10 bg-night/60 p-4 font-mono text-xs leading-relaxed text-cream outline-none focus:border-gold/60"
      />
      {err && <p className="text-sm text-rose">{err}</p>}
      <button
        type="button"
        className="btn-ghost text-sm"
        onClick={() => {
          try {
            const parsed: unknown = JSON.parse(text);
            const invalid = validateConfig(parsed);
            if (invalid) return setErr(invalid);
            setErr("");
            onApply(parsed as SiteConfig);
          } catch (e) {
            setErr(errMsg(e));
          }
        }}
      >
        Apply JSON
      </button>
    </>
  );
}

export default function Editor() {
  const [password, setPassword] = useState("");
  const [data, setData] = useState<SiteConfig | null>(null);
  const [sha, setSha] = useState("");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bulk, setBulk] = useState("");

  const load = async (pw: string) => {
    setLoading(true);
    setLoginError("");
    try {
      const res = await fetch("/api/config", { headers: { "x-edit-password": pw }, cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json.data);
      setSha(json.sha);
      setPassword(pw);
      setDirty(false);
      sessionStorage.setItem("edit-pw", pw);
    } catch (e) {
      setLoginError(errMsg(e));
      sessionStorage.removeItem("edit-pw");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("edit-pw");
    if (saved) load(saved);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!data) return <Login onLogin={load} error={loginError} loading={loading} />;

  const update = (fn: (d: SiteConfig) => void) => {
    setData((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });
    setDirty(true);
    if (status.kind !== "saving") setStatus({ kind: "idle" });
  };

  const save = async () => {
    const clean: SiteConfig = { ...data, kids: data.kids.map((k) => k.trim()).filter(Boolean) };
    const invalid = validateConfig(clean);
    if (invalid) return setStatus({ kind: "error", msg: invalid });
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-edit-password": password },
        body: JSON.stringify({ data: clean, sha }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setSha(json.sha);
      setData(clean);
      setDirty(false);
      setStatus({ kind: "saved", url: json.commitUrl });
    } catch (e) {
      setStatus({ kind: "error", msg: errMsg(e) });
    }
  };

  const fillPhotos = () => {
    const links = bulk.split(/\s+/).map((l) => l.trim()).filter(Boolean);
    if (!links.length) return;
    update((d) => {
      for (const link of links) {
        const empty = d.photos.find((p) => !p.link);
        if (empty) empty.link = link;
        else d.photos.push({ link, caption: "" });
      }
    });
    setBulk("");
  };

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">
          <span className="font-script text-3xl text-rose">Editor</span>
          <span className={`hidden rounded-full px-3 py-1 text-xs sm:inline ${dirty ? "bg-gold/15 text-gold-light" : "bg-white/5 text-muted"}`}>
            {dirty ? "Unsaved changes" : "All changes published"}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" className="btn-ghost px-4 py-2 text-sm">
              View site ↗
            </a>
            <motion.button
              type="button"
              onClick={save}
              disabled={!dirty || status.kind === "saving"}
              whileTap={{ scale: 0.95 }}
              className="btn-gold px-5 py-2 text-sm disabled:opacity-50"
            >
              {status.kind === "saving" ? "Publishing…" : "Save & publish"}
            </motion.button>
          </div>
        </div>
        <AnimatePresence>
          {(status.kind === "saved" || status.kind === "error") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`overflow-hidden text-sm ${status.kind === "saved" ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-deep/25 text-rose"}`}
            >
              <div className="mx-auto max-w-6xl px-5 py-2.5">
                {status.kind === "saved" ? (
                  <>
                    🎉 Saved to GitHub. Vercel is rebuilding — the live site updates in about a minute.{" "}
                    {status.url && (
                      <a href={status.url} target="_blank" className="underline underline-offset-2">
                        See the commit
                      </a>
                    )}
                  </>
                ) : (
                  <>⚠️ {status.msg}</>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[200px_1fr]">
        <nav className="hidden md:block">
          <ul className="sticky top-24 space-y-1">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-cream">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="space-y-6 pb-24">
          <TokenHelp />

          <Card id="basics" title="Names & date" subtitle="Change a name here and it updates everywhere on the site.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dad's real name" value={data.dad.name} onChange={(v) => update((d) => void (d.dad.name = v))} />
              <Field label="Dad is called" value={data.dad.call} onChange={(v) => update((d) => void (d.dad.call = v))} placeholder="Papa" />
              <Field label="Mom's real name" value={data.mom.name} onChange={(v) => update((d) => void (d.mom.name = v))} />
              <Field label="Mom is called" value={data.mom.call} onChange={(v) => update((d) => void (d.mom.call = v))} placeholder="Mummy" />
            </div>
            <Field
              label="Kids"
              value={data.kids.join(", ")}
              onChange={(v) => update((d) => void (d.kids = v.split(",").map((s) => s.trimStart())))}
              hint="Separate names with commas — shown as “Cherry & Bunny”."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Wedding date" type="date" value={data.weddingDate} onChange={(v) => update((d) => void (d.weddingDate = v))} />
              <Field
                label="Anniversary number"
                type="number"
                value={data.anniversaryNumber?.toString() ?? ""}
                onChange={(v) => update((d) => void (d.anniversaryNumber = v ? Math.max(1, Math.round(Number(v))) : null))}
                hint="Leave empty to calculate from the wedding date."
              />
            </div>
            <Field label="Browser tab title" value={data.pageTitle} onChange={(v) => update((d) => void (d.pageTitle = v))} />
            <Field label="Share message" value={data.shareText} onChange={(v) => update((d) => void (d.shareText = v))} />
            <Field
              label="Music"
              value={data.music}
              onChange={(v) => update((d) => void (d.music = v))}
              hint='"/music.mp3" for a file in the public folder, a link, or empty to hide the music button.'
            />
          </Card>

          <Card id="intro" title="Intro envelope" subtitle="The first screen they see.">
            <Toggle label="Show the envelope intro" checked={data.intro.show} onChange={(v) => update((d) => void (d.intro.show = v))} />
            <Field label="Text on the letter" multiline value={data.intro.letter} onChange={(v) => update((d) => void (d.intro.letter = v))} />
            <Field label="Line under the envelope" value={data.intro.title} onChange={(v) => update((d) => void (d.intro.title = v))} />
            <Field label="Button text" value={data.intro.button} onChange={(v) => update((d) => void (d.intro.button = v))} />
          </Card>

          <Card id="hero" title="Hero">
            <Field label="Tagline" value={data.hero.tagline} onChange={(v) => update((d) => void (d.hero.tagline = v))} />
            <Field label="Rotating ring text" value={data.hero.ringText} onChange={(v) => update((d) => void (d.hero.ringText = v))} />
          </Card>

          <Card id="photos" title="Memory photos" subtitle="Google Drive links must be shared as “Anyone with the link → Viewer”.">
            <div className="rounded-2xl border border-white/10 bg-night/40 p-4">
              <Field
                label="Quick add: paste many links"
                multiline
                rows={3}
                value={bulk}
                onChange={setBulk}
                placeholder={"One Drive link per line…"}
                hint="Fills the empty photo slots first, then adds new ones."
              />
              <button type="button" onClick={fillPhotos} className="btn-ghost mt-3 text-sm">
                Add these photos
              </button>
            </div>
            <ListEditor
              items={data.photos}
              onChange={(photos) => update((d) => void (d.photos = photos))}
              make={() => ({ link: "", caption: "" })}
              addLabel="Add photo"
              render={(p, set, i) => (
                <>
                  <PhotoInput label="Photo link" link={p.link} index={i} onChange={(link) => set({ ...p, link })} />
                  <Field label="Caption" value={p.caption} onChange={(caption) => set({ ...p, caption })} />
                </>
              )}
            />
          </Card>

          <Card id="then-now" title="Then & Now" subtitle="Use the same pose for extra magic.">
            <PhotoInput label="Then (wedding photo)" link={data.thenAndNow.then} onChange={(v) => update((d) => void (d.thenAndNow.then = v))} />
            <PhotoInput label="Now (recent photo)" index={2} link={data.thenAndNow.now} onChange={(v) => update((d) => void (d.thenAndNow.now = v))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Then label" value={data.thenAndNow.thenLabel} onChange={(v) => update((d) => void (d.thenAndNow.thenLabel = v))} />
              <Field label="Now label" value={data.thenAndNow.nowLabel} onChange={(v) => update((d) => void (d.thenAndNow.nowLabel = v))} />
            </div>
          </Card>

          <Card id="timeline" title="Love story timeline">
            <ListEditor
              items={data.timeline}
              onChange={(timeline) => update((d) => void (d.timeline = timeline))}
              make={() => ({ year: "", icon: "♥", title: "", text: "" })}
              addLabel="Add milestone"
              render={(it, set) => (
                <>
                  <div className="grid grid-cols-[1fr_80px] gap-3">
                    <Field label="Year" value={it.year} onChange={(year) => set({ ...it, year })} />
                    <Field label="Emoji" value={it.icon} onChange={(icon) => set({ ...it, icon })} />
                  </div>
                  <Field label="Title" value={it.title} onChange={(title) => set({ ...it, title })} />
                  <Field label="Story" multiline rows={2} value={it.text} onChange={(text) => set({ ...it, text })} />
                </>
              )}
            />
          </Card>

          <Card id="reasons" title="Reasons we love you" subtitle={`${data.reasons.length} cards — the heading shows this number automatically.`}>
            <ListEditor
              items={data.reasons}
              onChange={(reasons) => update((d) => void (d.reasons = reasons))}
              make={() => ""}
              addLabel="Add reason"
              render={(r, set) => <Field label="Reason" multiline rows={2} value={r} onChange={set} />}
            />
          </Card>

          <Card id="letter" title="Letter">
            <Field label="Greeting" value={data.letter.greeting} onChange={(v) => update((d) => void (d.letter.greeting = v))} />
            <ListEditor
              items={data.letter.body}
              onChange={(body) => update((d) => void (d.letter.body = body))}
              make={() => ""}
              addLabel="Add paragraph"
              render={(p, set) => <Field label="Paragraph" multiline rows={4} value={p} onChange={set} />}
            />
            <Field label="Sign-off" multiline rows={2} value={data.letter.signoff} onChange={(v) => update((d) => void (d.letter.signoff = v))} />
          </Card>

          <Card id="wishes" title="Wishes">
            <ListEditor
              items={data.wishes}
              onChange={(wishes) => update((d) => void (d.wishes = wishes))}
              make={() => ({ from: "", message: "" })}
              addLabel="Add wish"
              render={(w, set) => (
                <>
                  <Field label="From" value={w.from} onChange={(from) => set({ ...w, from })} />
                  <Field label="Message" multiline rows={2} value={w.message} onChange={(message) => set({ ...w, message })} />
                </>
              )}
            />
          </Card>

          <Card id="finale" title="Finale & footer">
            <Field label="Big closing line" value={data.finale.closing} onChange={(v) => update((d) => void (d.finale.closing = v))} />
            <Field label="Message after the candles" multiline value={data.finale.message} onChange={(v) => update((d) => void (d.finale.message = v))} />
            <Field label="Footer" value={data.footer} onChange={(v) => update((d) => void (d.footer = v))} />
          </Card>

          <Card id="json" title="Raw JSON" subtitle="For bulk edits. Apply, then Save & publish.">
            <RawJson
              data={data}
              onApply={(d) => {
                setData(d);
                setDirty(true);
              }}
            />
          </Card>
        </main>
      </div>
    </div>
  );
}
