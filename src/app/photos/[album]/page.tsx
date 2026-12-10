import { notFound } from "next/navigation";

// Photos album route deactivated for now.
export function generateStaticParams() {
  return [];
}

export default function PhotoAlbumPage() {
  notFound();
}
