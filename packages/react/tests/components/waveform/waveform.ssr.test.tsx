import {ssrSmoke} from "@heroui/testing/helpers";

import {Waveform} from "@/components/waveform";

describe("Waveform SSR", () => {
  it("renders mirrored waveform with time readout on the server", async () => {
    const {html} = await ssrSmoke(
      <Waveform duration={180} progress={25} samples={[0.2, 0.6, 0.9, 0.4]}>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>,
    );

    expect(html).toContain('data-slot="waveform"');
    expect(html).toContain('data-status="ready"');
    expect(html).toContain("0:45");
    expect(html).toContain("3:00");
  });

  it("renders loading states and overlays cleanly on the server", async () => {
    const {html} = await ssrSmoke(
      <Waveform isLoading loadingLabel="Analyzing track..." loadingVariant="shimmer">
        <Waveform.Track>
          <Waveform.Loading />
        </Waveform.Track>
      </Waveform>,
    );

    expect(html).toContain('role="progressbar"');
    expect(html).toContain("Analyzing track...");
  });

  it("renders region and marker composition on the server", async () => {
    const {html} = await ssrSmoke(
      <Waveform duration={120} samples={[0.3, 0.8, 0.5]} variant="preview">
        <Waveform.Track>
          <Waveform.Region end={60} mode="window" start={30} />
          <Waveform.Markers>
            <Waveform.Marker author="DJ" label="Drop" time={45} />
          </Waveform.Markers>
        </Waveform.Track>
      </Waveform>,
    );

    expect(html).toContain('data-slot="waveform-region"');
    expect(html).toContain('data-slot="waveform-markers"');
    expect(html).toContain("DJ at 0:45: Drop");
  });
});
