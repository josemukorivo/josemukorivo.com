import { ContactMessageCard } from "../../../_components/contact-message-card";
import styles from "./article-components.module.css";

export function ContactMessagePreview() {
  return (
    <figure
      aria-labelledby="contact-message-preview-title"
      className={styles.figure}
    >
      <figcaption className={styles.figureHeader}>
        <span
          className={styles.figureTitle}
          id="contact-message-preview-title"
        >
          The visitor reviews the message before anything is sent
        </span>
      </figcaption>
      <div className={styles.contactPreview}>
        <ContactMessageCard
          output={{
            email: "alex@example.com",
            message:
              "Hi Joseph, I read about the assistant on your personal website and would like to discuss a similar project.",
            name: "Alex Morgan"
          }}
          preview
        />
      </div>
    </figure>
  );
}
