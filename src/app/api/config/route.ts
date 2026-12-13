import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { validateConfig } from "@/lib/validate";

export const dynamic = "force-dynamic";

const REPO = process.env.GITHUB_REPO || "thakurabhishekgit/AnniSha";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const FILE = "src/config/site.json";
const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;

function authorized(req: Request) {
  const expected = process.env.EDIT_PASSWORD;
  const given = req.headers.get("x-edit-password") ?? "";
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function deny() {
  if (!process.env.EDIT_PASSWORD) return fail("EDIT_PASSWORD is not set in Vercel environment variables", 500);
  await new Promise((r) => setTimeout(r, 800));
  return NextResponse.json({ error: "Wrong password" }, { status: 401 });
}

function github(init?: RequestInit, query = "") {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set in Vercel environment variables");
  return fetch(API + query, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
  });
}

const fail = (e: unknown, status = 500) => NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status });

export async function GET(req: Request) {
  if (!authorized(req)) return deny();
  try {
    const res = await github(undefined, `?ref=${BRANCH}`);
    if (!res.ok) return fail(`GitHub responded ${res.status}: ${(await res.text()).slice(0, 200)}`, 502);
    const file = (await res.json()) as { content: string; sha: string };
    const data = JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
    return NextResponse.json({ data, sha: file.sha });
  } catch (e) {
    return fail(e);
  }
}

export async function PUT(req: Request) {
  if (!authorized(req)) return deny();
  try {
    const { data, sha } = (await req.json()) as { data: unknown; sha: string };
    const invalid = validateConfig(data);
    if (invalid) return fail(invalid, 400);

    const res = await github({
      method: "PUT",
      body: JSON.stringify({
        message: "Update site content from /edit",
        content: Buffer.from(JSON.stringify(data, null, 2) + "\n").toString("base64"),
        sha,
        branch: BRANCH,
      }),
    });
    if (res.status === 409 || res.status === 422)
      return fail("Someone else changed the content meanwhile. Reload the editor and try again.", 409);
    if (!res.ok) return fail(`GitHub responded ${res.status}: ${(await res.text()).slice(0, 200)}`, 502);

    const out = (await res.json()) as { content: { sha: string }; commit: { html_url: string } };
    return NextResponse.json({ sha: out.content.sha, commitUrl: out.commit.html_url });
  } catch (e) {
    return fail(e);
  }
}
