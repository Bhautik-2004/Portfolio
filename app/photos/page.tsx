import React from "react";
import type { Metadata } from "next";
import { ImageGrid } from "app/components/image-grid";
import { photos } from "app/lib/config";

export const metadata: Metadata = {
  title: "Photos",
  description: "Photos of Bhautik Vaghamshi at events like GDG Ahmedabad 2025 and SSIP 2025.",
  alternates: { canonical: "/photos", types: { "text/markdown": "/photos.md" } },
};

export default function Photos() {
  return (
    <section>
      <h1 className="mb-8 text-2xl font-medium">Photos</h1>

      <ImageGrid
        columns={2}
        images={photos}
      />
    </section>
  );
}
