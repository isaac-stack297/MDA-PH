import Image from "next/image";
import Icon from "./Icon";

// A photo frame that looks good with or without a photo.
// Pass src="/photos/name.jpg" (a file in /public/photos) once a real photo exists.
export default function Photo({ src, alt = "", ratio = "aspect-[4/5]", className = "", children }: {
  src?: string; alt?: string; ratio?: string; className?: string; children?: React.ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden ${ratio} ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
      ) : (
        children ?? (
          <div aria-hidden className="grid h-full w-full place-items-center bg-linear-to-br from-forest to-leaf text-sand/70">
            <Icon name="camera" className="h-10 w-10" />
          </div>
        )
      )}
    </div>
  );
}
