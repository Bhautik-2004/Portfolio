import Image from "next/image";
import type { Metadata } from "next";
import { metaData, profile, socialLinks } from "./lib/config";

export const metadata: Metadata = {
  title: { absolute: `Portfolio | ${metaData.name}` },
  description: metaData.description,
  alternates: { canonical: "/", types: { "text/markdown": "/index.md" } },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${metaData.baseUrl}/#person`,
      name: metaData.name,
      givenName: "Bhautik",
      familyName: "Vaghamshi",
      url: metaData.baseUrl,
      image: `${metaData.baseUrl}/profile.png`,
      jobTitle: profile.role,
      description: metaData.description,
      knowsAbout: profile.interests,
      email: socialLinks.email,
      sameAs: [
        socialLinks.github,
        socialLinks.linkedin,
        socialLinks.twitter,
        socialLinks.instagram,
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${metaData.baseUrl}/#website`,
      url: metaData.baseUrl,
      name: metaData.name,
      author: { "@id": `${metaData.baseUrl}/#person` },
    },
    {
      "@type": "ProfilePage",
      url: metaData.baseUrl,
      mainEntity: { "@id": `${metaData.baseUrl}/#person` },
    },
  ],
};

export default function Page() {
  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Image
        src="/profile.png"
        alt={`${metaData.name} profile photo`}
        className="rounded-full bg-gray-100 block lg:mt-5 mt-0 lg:mb-5 mb-10 mx-auto sm:float-right sm:ml-5 sm:mb-5 grayscale hover:grayscale-0"
        unoptimized
        width={160}
        height={160}
        priority
      />
      <h1 className="mb-8 text-2xl font-medium">Hey there! 👋</h1>
      <div className="prose prose-neutral dark:prose-invert">
        {profile.bio.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="mt-6">
        <a
          href={profile.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full bg-black text-white dark:bg-white dark:text-black px-6 py-2 font-medium hover:opacity-80 transition-opacity"
        >
          View my CV
        </a>
      </div>
    </section>
  );
}
