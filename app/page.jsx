import { Suspense } from "react";

import { Activity, ActivityFallback } from "./_components/home/activity";
import { ArticleIndex } from "./_components/home/article-index";
import { Experience } from "./_components/home/experience";
import { Hero } from "./_components/home/hero";
import styles from "./_components/home/home.module.css";
import { Section, SitePage } from "./_components/home/site-page";
import { Work } from "./_components/home/work";
import { JsonLd } from "./_components/json-ld";
import { localizePath } from "../lib/i18n-config";
import { getMessages, getRequestLocale } from "../lib/i18n-server";
import { projects } from "../lib/projects";
import { createPageMetadata } from "../lib/seo";
import {
  PERSON_ID,
  ORGANIZATION_ID,
  SITE_DESCRIPTION,
  SITE_EMAIL,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  WEBSITE_ID,
  absoluteUrl
} from "../lib/site";

const writing = [
  {
    id: "portfolio-ai-assistant",
    title: "Turning a Personal Website Into an AI Assistant",
    date: "Jul 2026",
    dateTime: "2026-07-25T10:00:00Z",
    href: "/blog/turning-a-personal-website-into-an-ai-assistant"
  },
  {
    id: "engineering-leadership-product-role",
    title: "Engineering Leadership Is a Product Role",
    date: "Jul 2026",
    dateTime: "2026-07-17T18:37:02Z",
    href: "/blog/engineering-leadership-is-a-product-role"
  },
  {
    id: "fortyone-agentic-project-management",
    title: "I Built an Agentic Project Management Tool",
    date: "Jan 2026",
    dateTime: "2026-01-10T09:17:19Z",
    href: "/blog/i-got-tired-of-jira-so-i-built-an-agentic-project-management-tool-and-open-sourced-it-3ghp"
  },
  {
    id: "react-value-comparison",
    title: "How React Checks if Two Values Are the Same Value",
    date: "Feb 2022",
    dateTime: "2022-02-14T05:47:53Z",
    href: "/blog/how-react-checks-if-2-values-are-the-same-value-3g4a"
  }
];

function createHomepageSchema(locale) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL,
      image: absoluteUrl("/assets/joseph.webp"),
      email: `mailto:${SITE_EMAIL}`,
      jobTitle: "AI Product Engineer and Head of Engineering",
      description: SITE_DESCRIPTION,
      homeLocation: {
        "@type": "Place",
        name: "Harare, Zimbabwe"
      },
      sameAs: SOCIAL_PROFILES,
      worksFor: {
        "@type": "Organization",
        name: "Art Circles"
      },
      affiliation: [
        {
          "@type": "Organization",
          name: "FortyOne",
          url: "https://www.fortyone.app"
        },
        {
          "@id": ORGANIZATION_ID
        }
      ],
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Chinhoyi University of Technology"
      },
      knowsAbout: [
        "AI product engineering",
        "AI agents",
        "Conversational AI",
        "Voice AI",
        "Human-in-the-loop AI systems",
        "Software engineering leadership",
        "Financial technology",
        "Software architecture",
        "Next.js",
        "Go"
      ]
    },
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "Complexus",
      url: "https://complexus.tech",
      founder: {
        "@id": PERSON_ID
      },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "professional enquiries",
        email: SITE_EMAIL,
        availableLanguage: ["English", "Shona"]
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Harare",
        addressCountry: "ZW"
      }
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: locale,
      author: {
        "@id": PERSON_ID
      },
      publisher: {
        "@id": PERSON_ID
      }
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      isPartOf: {
        "@id": WEBSITE_ID
      },
      mainEntity: {
        "@id": PERSON_ID
      }
      }
    ]
  };
}

export async function generateMetadata() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);

  return createPageMetadata({
    title: `${SITE_NAME} — ${messages.headerRole}`,
    description: messages.home.introLocation,
    path: localizePath("/", locale),
    locale
  });
}

export default async function Home() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const home = messages.home;
  const localizedWriting = writing.map((article) => ({
    ...article,
    href: localizePath(article.href, locale)
  }));
  const localizedProjects = projects.map((project) => ({
    ...project,
    meta: messages.projects.items[project.id]?.meta ?? project.domain,
    text:
      messages.projects.items[project.id]?.description ?? project.description
  }));

  return (
    <SitePage isHome locale={locale} messages={messages}>
      <JsonLd data={createHomepageSchema(locale)} />
      <Hero home={home} locale={locale} />

      <Section
        id="work"
        link={{
          href: localizePath("/projects", locale),
          label: home.allProjects
        }}
        title={home.sections.projects}
      >
        <Work
          labels={{
          copyLink: messages.projects.copyLink,
          explore: messages.projects.explore,
          linkCopied: messages.projects.linkCopied,
          openTab: messages.projects.openTab,
          reload: messages.projects.reload
        }}
          projects={localizedProjects}
        />
      </Section>

      <Section id="experience" title={home.sections.experience}>
        <Experience items={home.experienceItems} />
      </Section>

      <Section title={home.sections.education}>
        <div className={styles.education}>
          <p>
            <strong>{home.mba}</strong>, {home.mbaAfter}
          </p>
          <p>
            {home.degreePrefix} <strong>{home.degree}</strong>{" "}
            {home.degreeAfter}
          </p>
        </div>
      </Section>

      <Section id="activity" title={home.sections.activity}>
        <Suspense fallback={<ActivityFallback messages={home.github} />}>
          <Activity locale={locale} messages={home.github} />
        </Suspense>
      </Section>

      <Section
        id="writing"
        link={{ href: localizePath("/blog", locale), label: home.allWriting }}
        title={home.sections.writing}
      >
        <ArticleIndex articles={localizedWriting} />
      </Section>
    </SitePage>
  );
}
