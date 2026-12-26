import complexus from "../../../public/assets/previews/complexus-site.webp";
import complexusPhone from "../../../public/assets/previews/complexus-site-phone.webp";
import findable from "../../../public/assets/previews/findable-site.webp";
import findablePhone from "../../../public/assets/previews/findable-site-phone.webp";
import fortyone from "../../../public/assets/previews/fortyone-site.webp";
import fortyonePhone from "../../../public/assets/previews/fortyone-site-phone.webp";
import { ExternalMark } from "../external-link";
import { ConfigExample } from "./config-example";
import styles from "./home.module.css";
import { LiveSite } from "./live-site";

const SITES = {
  complexus: { still: complexus, stillPhone: complexusPhone },
  // Opens on a notice about its test data, so it waits to be asked for.
  findable: { onReach: true, still: findable, stillPhone: findablePhone },
  fortyone: { still: fortyone, stillPhone: fortyonePhone }
};

/** Each project on its own ground, showing the thing itself at full width. */
export function Work({
  headingLevel: Heading = "h3",
  labels,
  preload,
  projects
}) {
  return (
    <div className={styles.work}>
      {projects.map((project, index) => {
        const site = SITES[project.id];

        return (
          <article
            className={styles.project}
            data-project={project.id}
            key={project.id}
          >
            <div className={styles.projectHead}>
              <Heading>{project.name}</Heading>
              <div className={styles.projectCopy}>
                <p>{project.text}</p>
                <p className={styles.projectMeta}>
                  <span>{project.meta}</span>
                  <a
                    className="group"
                    href={project.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {project.domain}
                    <ExternalMark />
                  </a>
                </p>
              </div>
            </div>
            <div className={styles.stage}>
              {site ? (
                <LiveSite
                  {...site}
                  domain={project.domain}
                  href={project.href}
                  labels={labels}
                  name={project.name}
                  preload={preload && index === 0}
                />
              ) : (
                <ConfigExample />
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
