import { useState } from "react";
import { Image } from "react-native";

import { getLessonImage, images } from "@/constants/images";

/** Use a bundled topic image, with a bundled fallback for unknown topics or asset errors. */
export default function LessonImage({ title }: { title: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      source={failed ? images.palace : getLessonImage(title)}
      onError={() => setFailed(true)}
      resizeMode={failed ? "contain" : "cover"}
      className="lessons-hero"
      // React Native Web otherwise applies bundled image dimensions ahead of classes.
      style={{ width: "100%", height: 235 }}
      accessibilityLabel={`${title} illustration`}
    />
  );
}
