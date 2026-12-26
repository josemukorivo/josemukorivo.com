import { PageIntro, SitePage } from "../_components/home/site-page";
import { Work } from "../_components/home/work";
import { JsonLd } from "../_components/json-ld";
import { localizePath } from "../../lib/i18n-config";
import { getMessages, getRequestLocale } from "../../lib/i18n-server";
import { projects } from "../../lib/projects";
import { createPageMetadata } from "../../lib/seo";
import { PERSON_ID, SITE_URL, WEBSITE_ID } from "../../lib/site";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);

  return createPageMetadata({
    title: messages.projects.title,
    socialTitle: `${messages.projects.title} — Joseph Mukorivo`,
    description: messages.projects.description,
    path: localizePath("/projects", locale),
    locale,
    keywords: [
      "Joseph Mukorivo projects",
      "AI product engineering",
      "AI agents",
      "FortyOne",
      "Complexus",
      "Go open source"
    ]
  });
}

export default async function ProjectsPage() {
  const locale = await getRequestLocale();
  const messages = getMessages(locale);
  const localizedProjects = projects.map((project) => ({
    ...project,
    meta: messages.projects.items[project.id]?.meta ?? project.domain,
    text:
      messages.projects.items[project.id]?.description ?? project.description
  }));
  const description = messages.projects.description;
  const projectsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/projects#projects`,
    url: `${SITE_URL}${localizePath("/projects", locale)}`,
    name: `Joseph Mukorivo — ${messages.projects.title}`,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    author: { "@id": PERSON_ID },
    numberOfItems: localizedProjects.length,
    itemListElement: localizedProjects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: project.href,
      name: project.name
    }))
  };

  return (
    <SitePage locale={locale} messages={messages}>
      <JsonLd data={projectsSchema} />
      <PageIntro description={description} title={messages.projects.title} />
      <Work
        labels={{
          copyLink: messages.projects.copyLink,
          explore: messages.projects.explore,
          linkCopied: messages.projects.linkCopied,
          openTab: messages.projects.openTab,
          reload: messages.projects.reload
        }}
        headingLevel="h2"
        preload
        projects={localizedProjects}
      />
    </SitePage>
  );
}
