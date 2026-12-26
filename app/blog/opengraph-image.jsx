import {
  createSocialImage,
  socialImageContentType,
  socialImageSize
} from "../_components/social-card";

export const alt = "Writing by Joseph Mukorivo";
export const size = socialImageSize;
export const contentType = socialImageContentType;

export default function OpenGraphImage() {
  return createSocialImage({
    detail: "AI products, engineering leadership and complex systems",
    title: "Writing"
  });
}
