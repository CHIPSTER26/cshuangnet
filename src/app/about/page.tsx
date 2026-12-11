import type { Metadata } from "next";
import { NotionBlocks } from "@/components/NotionBlocks";
import { SketchFrame, TearEdge } from "@/components/SketchDefs";
import { siteConfig } from "@/config/site";
import { getAboutData } from "@/lib/notion";
import type { ContentBlock } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About",
  description: siteConfig.tagline,
};

function splitAboutBlocks(blocks: ContentBlock[]): {
  introBlocks: ContentBlock[];
  lowerBlocks: ContentBlock[];
} {
  const firstHeadingIdx = blocks.findIndex(
    (b) => b.type === "heading_1" || b.type === "heading_2"
  );
  if (firstHeadingIdx === -1) {
    return { introBlocks: blocks, lowerBlocks: [] };
  }
  return {
    introBlocks: blocks.slice(0, firstHeadingIdx),
    lowerBlocks: blocks.slice(firstHeadingIdx),
  };
}

export default async function AboutPage() {
  const aboutData = await getAboutData();
  const notionAboutBlocks = aboutData?.blocks;
  const avatarSrc = aboutData?.avatarUrl || siteConfig.avatar;
  const hasNotionAbout = Boolean(notionAboutBlocks && notionAboutBlocks.length > 0);
  const { introBlocks, lowerBlocks } = hasNotionAbout
    ? splitAboutBlocks(notionAboutBlocks!)
    : { introBlocks: [], lowerBlocks: [] };

  return (
    <>
      <section className="wrap pt-4 pb-14">
        <div className="rail-grid">
          <h1 className="page-title sticky-rail text-[var(--ink)]">
            {siteConfig.about.heading}
          </h1>

          <div className="measure">
            <div className="mb-8 max-w-xs">
              <SketchFrame rotate="-1.4deg">
                <img
                  src={avatarSrc}
                  alt={siteConfig.name}
                  className="aspect-square w-full object-cover"
                />
              </SketchFrame>
            </div>

            {hasNotionAbout ? (
              introBlocks.length > 0 && <NotionBlocks blocks={introBlocks} />
            ) : (
              <div className="prose space-y-5 text-lg">
                {siteConfig.about.intro.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sheet sheet-t">
        <TearEdge fill="var(--t-teal)" />
        <div className="wrap">
          <div className="rail-grid">
            <div />
            <div className="measure">
              {hasNotionAbout ? (
                lowerBlocks.length > 0 && <NotionBlocks blocks={lowerBlocks} />
              ) : (
                <div className="prose space-y-5 text-lg">
                  <h2 className="text-2xl font-extrabold">What I write about</h2>
                  <ul className="list-disc space-y-2 pl-6">
                    {siteConfig.about.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>

                  <h2 className="pt-4 text-2xl font-extrabold">Connect</h2>
                  <ul className="list-disc space-y-2 pl-6">
                    {/* GitHub deactivated for now; uncomment to restore
                    <li>
                      <a
                        href={siteConfig.social.github}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        GitHub
                      </a>
                    </li>
                    */}
                    <li>
                      <a
                        href={siteConfig.social.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn
                      </a>
                    </li>
                    {/* X deactivated for now; uncomment to restore
                    <li>
                      <a
                        href={siteConfig.social.x}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        X
                      </a>
                    </li>
                    */}
                    <li>
                      <a href={`mailto:${siteConfig.email}`}>Email ({siteConfig.email})</a>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
