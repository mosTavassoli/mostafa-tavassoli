import { shareImage, shareSize } from "@/components/share-image";

export const alt = "Mostafa Tavassoli — Systems, tested and explained.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage();
}
