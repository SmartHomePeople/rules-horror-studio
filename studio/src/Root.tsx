import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { SnowdayShort, SNOWDAY_FRAMES } from "./videos/snowday/Snowday";
import { BroadcastShort, BROADCAST_FRAMES } from "./videos/broadcast/Broadcast";
import { Broadcast2Short, BROADCAST2_FRAMES } from "./videos/broadcast2/Broadcast";
import { WhyShort, WHY_FRAMES } from "./videos/why/Why";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SnowDayEp1" component={SnowdayShort} durationInFrames={SNOWDAY_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BroadcastEp1" component={BroadcastShort} durationInFrames={BROADCAST_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="BroadcastEp2" component={Broadcast2Short} durationInFrames={BROADCAST2_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="WhyEp1" component={WhyShort} durationInFrames={WHY_FRAMES} fps={30} width={1080} height={1920} />
    </>
  );
};
