"use client";

import {Paperclip} from "@gravity-ui/icons";
import {Button, LoadingButton, Spinner} from "@heroui/react";
import React, {useEffect, useState} from "react";

export function LoadingState() {
  const [isLoading, setLoading] = useState(false);
  const [failure, setFailure] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (failure !== "loading") return;
    const frame = requestAnimationFrame(() => setFailure("done"));

    return () => cancelAnimationFrame(frame);
  }, [failure]);

  const handlePress = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button isPending={isLoading} onPress={handlePress}>
        {({isPending}) => (
          <>
            {isPending ? <Spinner color="current" size="sm" /> : <Paperclip />}
            {isPending ? "上传中…" : "上传文件"}
          </>
        )}
      </Button>
      <LoadingButton
        icon={<Paperclip />}
        labels={{done: "上传失败", idle: "模拟上传失败"}}
        result="failure"
        state={failure}
        onPress={() => setFailure("loading")}
      />
    </div>
  );
}
