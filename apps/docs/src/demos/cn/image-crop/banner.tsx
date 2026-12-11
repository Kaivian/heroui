"use client";

import {Button, Banner as HeroBanner, ImageCrop} from "@heroui/react";
import {useState} from "react";

const SOURCE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="50%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="1200" height="400" fill="url(#g)"/><circle cx="960" cy="120" r="160" fill="#38bdf8" fill-opacity="0.24"/><circle cx="240" cy="280" r="180" fill="#818cf8" fill-opacity="0.22"/></svg>',
  );

export function Banner() {
  const [isOpen, setIsOpen] = useState(false);
  const [croppedUrl, setCroppedUrl] = useState<string>(SOURCE_SVG);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <HeroBanner hasImage radius="lg" size="sm">
        <HeroBanner.Image showScrim alt="裁剪后的横幅预览" src={croppedUrl} />
        <HeroBanner.Actions>
          <Button size="sm" variant="secondary" onPress={() => setIsOpen(true)}>
            裁剪横幅
          </Button>
        </HeroBanner.Actions>
      </HeroBanner>
      <ImageCrop
        aspectRatio={4.75}
        cancelLabel="取消"
        fileName="banner-crop"
        isOpen={isOpen}
        saveLabel="保存"
        shape="rect"
        src={SOURCE_SVG}
        title="裁剪横幅"
        onOpenChange={setIsOpen}
        onCropComplete={(result) => {
          setCroppedUrl(result.url);
        }}
      />
    </div>
  );
}
