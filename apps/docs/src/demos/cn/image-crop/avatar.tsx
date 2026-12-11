"use client";

import {Button, Avatar as HeroAvatar, ImageCrop} from "@heroui/react";
import {useState} from "react";

const SOURCE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><rect width="320" height="320" fill="url(#bg)"/><circle cx="160" cy="124" r="52" fill="#fff" fill-opacity="0.92"/><path d="M72 272c16-48 52-74 88-74s72 26 88 74" fill="#fff" fill-opacity="0.92"/></svg>',
  );

export function Avatar() {
  const [isOpen, setIsOpen] = useState(false);
  const [croppedUrl, setCroppedUrl] = useState<string>(SOURCE_SVG);

  return (
    <div className="flex items-center gap-4">
      <HeroAvatar size="lg">
        <HeroAvatar.Image alt="裁剪后的头像预览" src={croppedUrl} />
        <HeroAvatar.Fallback>AV</HeroAvatar.Fallback>
      </HeroAvatar>
      <Button size="sm" variant="secondary" onPress={() => setIsOpen(true)}>
        裁剪头像
      </Button>
      <ImageCrop
        aspectRatio={1}
        cancelLabel="取消"
        fileName="avatar-crop"
        isOpen={isOpen}
        saveLabel="保存"
        shape="round"
        src={SOURCE_SVG}
        title="裁剪头像"
        onOpenChange={setIsOpen}
        onCropComplete={(result) => {
          setCroppedUrl(result.url);
        }}
      />
    </div>
  );
}
