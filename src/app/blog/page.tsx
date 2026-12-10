import type { Metadata } from "next";
import { ArchiveClient } from "@/components/ArchiveClient";
import { getAllEntries } from "@/lib/notion";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays, notes, and bookmarked links.",
};

export default async function BlogArchivePage() {
  const { entries } = await getAllEntries();
  return <ArchiveClient entries={entries} />;
}
