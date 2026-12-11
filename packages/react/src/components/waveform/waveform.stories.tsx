import type {WaveformPhase} from "./waveform-utils";
import type {Meta, StoryObj} from "@storybook/react";

import React, {useState} from "react";

import {Button} from "../button";

import {Waveform} from "./index";

const SAMPLE_PEAKS: number[] = Array.from({length: 120}, (_, index) => {
  const wave =
    Math.sin(index * 0.16) * 0.28 + Math.cos(index * 0.43) * 0.18 + Math.sin(index * 0.05) * 0.25;

  return Math.max(0.12, Math.min(1, 0.45 + wave));
});

const SAMPLE_PHASES: WaveformPhase[] = [
  {id: "p1", start: 0, type: "intro"},
  {id: "p2", start: 35, type: "build-up"},
  {id: "p3", start: 68, type: "drop"},
  {id: "p4", start: 125, type: "breakdown"},
  {id: "p5", start: 162, type: "outro"},
];

const meta: Meta<typeof Waveform> = {
  argTypes: {
    barGap: {
      control: {max: 10, min: 0, step: 1, type: "number"},
    },
    barRadius: {
      control: {max: 8, min: 0, step: 0.5, type: "number"},
    },
    barWidth: {
      control: {max: 12, min: 1, step: 1, type: "number"},
    },
    color: {
      control: "select",
      options: ["accent", "default", "success", "warning", "danger"],
    },
    loadingVariant: {
      control: "select",
      options: ["baseline", "bars", "shimmer"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg", "hero"],
    },
    status: {
      control: "select",
      options: ["ready", "loading", "empty", "error"],
    },
    variant: {
      control: "select",
      options: ["mirrored", "bars", "preview"],
    },
  },
  component: Waveform,
  decorators: [
    (Story) => (
      <div className="w-full max-w-2xl p-6">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  title: "Components/Media/Waveform",
};

export default meta;
type Story = StoryObj<typeof Waveform>;

export const Default: Story = {
  render: (args) => {
    const [progress, setProgress] = useState(34);
    const [isPlaying, setIsPlaying] = useState(true);

    return (
      <Waveform
        {...args}
        duration={212}
        isPlaying={isPlaying}
        progress={progress}
        samples={SAMPLE_PEAKS}
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span className="font-medium text-foreground">Tidal Resonance (Original Mix)</span>
          <span>128 BPM</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
        <Waveform.Controls>
          <Button size="sm" variant="secondary" onPress={() => setIsPlaying((prev) => !prev)}>
            {isPlaying ? "Pause" : "Play"}
          </Button>
        </Waveform.Controls>
      </Waveform>
    );
  },
};

export const LoadingStates: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Waveform isLoading duration={180} loadingVariant="baseline" />
      <Waveform
        isLoading
        duration={180}
        loadingLabel="Decoding frequency peaks..."
        loadingVariant="bars"
      />
      <Waveform
        isLoading
        duration={180}
        loadingLabel="Generating mirrored silhouette..."
        loadingVariant="shimmer"
      />
      <Waveform duration={180} status="empty" />
      <Waveform duration={180} status="error" />
    </div>
  ),
};

export const Variants: Story = {
  render: () => {
    const [progress, setProgress] = useState(42);

    return (
      <div className="flex flex-col gap-6">
        <Waveform
          isPlaying
          duration={200}
          progress={progress}
          samples={SAMPLE_PEAKS}
          variant="mirrored"
          onSeek={setProgress}
        >
          <Waveform.Header>
            <span>Mirrored (67% Baseline)</span>
          </Waveform.Header>
          <Waveform.Track />
          <Waveform.Time />
        </Waveform>

        <Waveform
          isPlaying
          duration={200}
          progress={progress}
          samples={SAMPLE_PEAKS}
          variant="bars"
          onSeek={setProgress}
        >
          <Waveform.Header>
            <span>Symmetrical Bars</span>
          </Waveform.Header>
          <Waveform.Track />
          <Waveform.Time />
        </Waveform>

        <Waveform
          isPlaying
          duration={200}
          progress={progress}
          samples={SAMPLE_PEAKS}
          variant="preview"
          onSeek={setProgress}
        >
          <Waveform.Header>
            <span>Preview Highlight</span>
          </Waveform.Header>
          <Waveform.Track>
            <Waveform.Region end={90} mode="window" start={60} />
          </Waveform.Track>
          <Waveform.Time />
        </Waveform>
      </div>
    );
  },
};

export const PreviewWindow: Story = {
  render: () => {
    const [range, setRange] = useState<[number, number]>([45, 75]);
    const [progress, setProgress] = useState(28);

    return (
      <Waveform
        isPlaying
        duration={210}
        progress={progress}
        samples={SAMPLE_PEAKS}
        size="lg"
        variant="preview"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span>30s Preview Selection</span>
          <span className="font-mono">
            {Math.round(range[0])}s - {Math.round(range[1])}s
          </span>
        </Waveform.Header>
        <Waveform.Track>
          <Waveform.Region
            end={range[1]}
            mode="window"
            start={range[0]}
            onChange={(start, end) => setRange([start, end])}
          />
        </Waveform.Track>
        <Waveform.Time />
      </Waveform>
    );
  },
};

export const RegionSelection: Story = {
  render: () => {
    const [range, setRange] = useState<[number, number]>([30, 120]);
    const [progress, setProgress] = useState(40);

    return (
      <Waveform
        isPlaying
        duration={210}
        progress={progress}
        samples={SAMPLE_PEAKS}
        size="lg"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span>Analyze Region</span>
          <span className="font-mono">{Math.round(range[1] - range[0])}s selected</span>
        </Waveform.Header>
        <Waveform.Track>
          <Waveform.Region
            end={range[1]}
            mode="range"
            start={range[0]}
            onChange={(start, end) => setRange([start, end])}
          />
        </Waveform.Track>
        <Waveform.Time />
      </Waveform>
    );
  },
};

export const TrackPhases: Story = {
  render: () => {
    const [progress, setProgress] = useState(48);

    return (
      <Waveform
        isPlaying
        duration={210}
        progress={progress}
        samples={SAMPLE_PEAKS}
        size="lg"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span>Phase Breakdown</span>
        </Waveform.Header>
        <Waveform.Track>
          <Waveform.Phases phases={SAMPLE_PHASES} />
        </Waveform.Track>
        <Waveform.Time />
      </Waveform>
    );
  },
};

export const CommentMarkers: Story = {
  render: () => {
    const [currentTime, setCurrentTime] = useState(69);
    const [commentTimestamp, setCommentTimestamp] = useState<number | null>(null);

    return (
      <Waveform
        allowCommentPin
        isPlaying
        commentAuthor="You"
        commentTimestamp={commentTimestamp}
        currentTime={currentTime}
        duration={210}
        samples={SAMPLE_PEAKS}
        size="hero"
        onCommentTimestampChange={setCommentTimestamp}
        onSeekTime={setCurrentTime}
      >
        <Waveform.Track>
          <Waveform.Markers>
            <Waveform.Marker author="Aria" label="Huge drop!" time={68} />
            <Waveform.Marker author="Kenji" color="#3a666c" label="Love this groove" time={112} />
            <Waveform.Marker author="Mina" label="Clean transition" time={168} />
          </Waveform.Markers>
        </Waveform.Track>
        <Waveform.Time />
      </Waveform>
    );
  },
};

export const SizesAndGeometry: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["sm", "md", "lg", "hero"] as const).map((size) => (
        <Waveform
          key={size}
          isPlaying
          duration={180}
          progress={45}
          samples={SAMPLE_PEAKS}
          size={size}
        >
          <Waveform.Header>
            <span className="uppercase">{size}</span>
          </Waveform.Header>
          <Waveform.Track />
          <Waveform.Time />
        </Waveform>
      ))}
      <Waveform
        isPlaying
        barGap={3}
        barRadius={2}
        barWidth={4}
        duration={180}
        progress={55}
        samples={SAMPLE_PEAKS}
        size="md"
        width={420}
      >
        <Waveform.Header>
          <span>Custom Geometry (width=420, barWidth=4, barGap=3)</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Waveform duration={180} isPlaying={false} progress={35} samples={SAMPLE_PEAKS}>
        <Waveform.Header>
          <span>Paused (dimmed)</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>

      <Waveform isDisabled duration={180} progress={35} samples={SAMPLE_PEAKS}>
        <Waveform.Header>
          <span>Disabled</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>
    </div>
  ),
};
