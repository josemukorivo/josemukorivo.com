import {
  createSocialImage,
  socialImageContentType,
  socialImageSize
} from "../_components/social-card";

export const alt = "Projects by Joseph Mukorivo";
export const size = socialImageSize;
export const contentType = socialImageContentType;

export default function OpenGraphImage() {
  return createSocialImage({
    detail: "Products, companies and open-source work",
    title: "Projects"
  });
}
