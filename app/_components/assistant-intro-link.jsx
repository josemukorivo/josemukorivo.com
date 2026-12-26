"use client";

import Link from "next/link";
import { requestPortfolioAssistantOpen } from "./assistant-events";
import { IconArrow } from "./site-icon";
import { localizePath } from "../../lib/i18n-config";

function AssistantArrow() {
  return <IconArrow />;
}

export function AssistantIntroLink({ children, locale = "en" }) {
  return (
    <>
      <button
        aria-controls="portfolio-assistant-dialog"
        className="assistant-intro-link assistant-intro-link-desktop"
        onClick={() => requestPortfolioAssistantOpen("homepage_intro")}
        type="button"
      >
        <span>{children}</span>
        <AssistantArrow />
        <span className="sr-only">—opens Maya, my AI assistant</span>
      </button>
      <Link
        className="assistant-intro-link assistant-intro-link-mobile"
        href={localizePath("/assistant", locale)}
      >
        <span>{children}</span>
        <AssistantArrow />
        <span className="sr-only">—opens Maya, my AI assistant</span>
      </Link>
    </>
  );
}
