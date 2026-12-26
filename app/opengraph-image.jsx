import {
  createSocialImage,
  socialImageContentType,
  socialImageSize
} from "./_components/social-card";
import { SITE_TITLE } from "../lib/site";

export const alt = SITE_TITLE;
export const size = socialImageSize;
export const contentType = socialImageContentType;

export default function OpenGraphImage() {
  return createSocialImage({
    detail: "AI Product Engineer & Engineering Leader",
    title: "I care\nabout useful\nsoftware",
    withPortrait: true
  });
}
