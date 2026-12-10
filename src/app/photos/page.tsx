import { notFound } from "next/navigation";

// Photos site deactivated for now.
// To reactivate: restore the PhotosPage implementation and uncomment Photos in src/config/site.ts.
export default function PhotosPage() {
  notFound();
}
