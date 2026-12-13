import type { Metadata } from "next";
import Editor from "@/components/editor/Editor";

export const metadata: Metadata = {
  title: "Edit anniversary site",
  robots: { index: false, follow: false },
};

export default function EditPage() {
  return <Editor />;
}
