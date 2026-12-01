import { useState } from "react";
import { Image } from "react-native";

import { getLessonImage, images } from "@/constants/images";

/** Use a topic image when available; keep a bundled fallback for offline use. */
export default function LessonImage({ title }: { title: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      source={failed ? images.palace : getLessonImage(title)}
      onError={() => setFailed(true)}
      resizeMode={failed ? "contain" : "cover"}
      className="lessons-hero"
      accessibilityLabel={`${title} illustration`}
    />
  );
}
