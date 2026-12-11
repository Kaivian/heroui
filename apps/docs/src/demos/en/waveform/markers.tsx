"use client";

import {Button, Waveform, formatWaveformTime} from "@heroui/react";
import {useEffect, useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

const COMMENTS = [
  {author: "Aria", color: "#3a666c", id: "c1", text: "Clean kick intro", time: 24},
  {author: "Kenji", color: "#94d9de", id: "c2", text: "Unreal drop energy!", time: 48},
  {author: "Mina", color: "#a5cde8", id: "c3", text: "Smooth transition tail", time: 86},
];

export function Markers() {
  const duration = 120;
  const [currentTime, setCurrentTime] = useState(23);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPinTime, setUserPinTime] = useState<number | null>(null);

  useEffect(() => {
    if (!isPlaying) return;

    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;

      lastTime = now;
      setCurrentTime((prev) => {
        const next = prev + dtSec;

        return next >= duration ? 0 : next;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, duration]);

  return (
    <Waveform
      allowCommentPin
      className="w-full max-w-xl"
      commentAuthor="You"
      commentTimestamp={userPinTime}
      currentTime={currentTime}
      duration={duration}
      isPlaying={isPlaying}
      samples={DEMO_WAVEFORM_PEAKS}
      size="hero"
      onCommentTimestampChange={setUserPinTime}
      onSeekTime={setCurrentTime}
    >
      <Waveform.Header>
        <span className="font-medium text-foreground">Timestamped Comments</span>
        <span className="text-xs text-muted">
          {userPinTime !== null
            ? `Your comment pin at ${formatWaveformTime(userPinTime)}`
            : "Hover near baseline & click to pin avatar"}
        </span>
      </Waveform.Header>
      <Waveform.Track>
        <Waveform.Markers>
          {COMMENTS.map((comment) => (
            <Waveform.Marker
              key={comment.id}
              activeWindow={4}
              author={comment.author}
              color={comment.color}
              label={comment.text}
              time={comment.time}
              onClick={() => {
                setCurrentTime(comment.time);
              }}
            />
          ))}
        </Waveform.Markers>
      </Waveform.Track>
      <Waveform.Time />
      <Waveform.Controls>
        <Button size="sm" variant="secondary" onPress={() => setIsPlaying((prev) => !prev)}>
          {isPlaying ? "Pause" : "Play"}
        </Button>
      </Waveform.Controls>
    </Waveform>
  );
}
