import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { PuebloShort, PUEBLO_FRAMES } from "./videos/pueblo/Pueblo";
import { CuriosAcaros, CURIOS_FRAMES } from "./videos/curios/Curios";
import { AlexShort } from "./videos/alejandro-luispa/Alex";
import { TOTAL as ALEX_FRAMES } from "./videos/alejandro-luispa/story";
import { MelazaCheckpoint, MelazaVideo, MELAZA_FRAMES, MELAZA_VIDEO_FRAMES } from "./videos/melaza/Melaza";

export const Root: React.FC = () => (
  <>
    {/* 24 dic tarde: BridgeShort apunta a c24v5 (biblioteca/libros; c24v4 parque vetado) porque el workflow
        existente render-cartoon3d renderiza BridgeShort en 2025 frames y el
        conector da 403 al tocar workflows; el clean se recorta local a c24v5 (1440). */}
    <Composition id="BridgeShort" component={PuebloShort} defaultProps={{ variant: "c24v6" }} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PuebloV1" component={PuebloShort} defaultProps={{ variant: "v1" }} durationInFrames={PUEBLO_FRAMES.v1} fps={30} width={1080} height={1920} />
    <Composition id="PuebloV2" component={PuebloShort} defaultProps={{ variant: "v2" }} durationInFrames={PUEBLO_FRAMES.v2} fps={30} width={1080} height={1920} />
    <Composition id="PuebloV3" component={PuebloShort} defaultProps={{ variant: "v3" }} durationInFrames={PUEBLO_FRAMES.v3} fps={30} width={1080} height={1920} />
    <Composition id="AbsurdaNevera" component={PuebloShort} defaultProps={{ variant: "absurda" }} durationInFrames={PUEBLO_FRAMES.absurda} fps={30} width={1080} height={1920} />
    {/* genérica parametrizada: --props='{"variant":"v2"}' (duración = v1; para render final usar PuebloV1/V2/V3) */}
    <Composition id="PuebloShort" component={PuebloShort} defaultProps={{ variant: "v1" }} durationInFrames={PUEBLO_FRAMES.v1} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC23V1" component={PuebloShort} defaultProps={{ variant: "c23v1" }} durationInFrames={PUEBLO_FRAMES.c23v1} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC23V2" component={PuebloShort} defaultProps={{ variant: "c23v2" }} durationInFrames={PUEBLO_FRAMES.c23v2} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC23V3" component={PuebloShort} defaultProps={{ variant: "c23v3" }} durationInFrames={PUEBLO_FRAMES.c23v3} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V1" component={PuebloShort} defaultProps={{ variant: "c24v1" }} durationInFrames={PUEBLO_FRAMES.c24v1} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V2" component={PuebloShort} defaultProps={{ variant: "c24v2" }} durationInFrames={PUEBLO_FRAMES.c24v2} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V3" component={PuebloShort} defaultProps={{ variant: "c24v3" }} durationInFrames={PUEBLO_FRAMES.c24v3} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V6" component={PuebloShort} defaultProps={{ variant: "c24v6" }} durationInFrames={PUEBLO_FRAMES.c24v6} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V5" component={PuebloShort} defaultProps={{ variant: "c24v5" }} durationInFrames={PUEBLO_FRAMES.c24v5} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC24V4" component={PuebloShort} defaultProps={{ variant: "c24v4" }} durationInFrames={PUEBLO_FRAMES.c24v4} fps={30} width={1080} height={1920} />
    <Composition id="BridgeOriginal" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC25V1" component={PuebloShort} defaultProps={{ variant: "c25v1" }} durationInFrames={PUEBLO_FRAMES.c25v1} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC25V2" component={PuebloShort} defaultProps={{ variant: "c25v2" }} durationInFrames={PUEBLO_FRAMES.c25v2} fps={30} width={1080} height={1920} />
    <Composition id="CartoonC25V3" component={PuebloShort} defaultProps={{ variant: "c25v3" }} durationInFrames={PUEBLO_FRAMES.c25v3} fps={30} width={1080} height={1920} />
    <Composition id="CuriosAcaros" component={CuriosAcaros} durationInFrames={CURIOS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="AlejandroLuispa" component={AlexShort} durationInFrames={ALEX_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MelazaVideo" component={MelazaVideo} durationInFrames={MELAZA_VIDEO_FRAMES} fps={24} width={1080} height={1920} />
    <Composition id="MelazaCheckpoint" component={MelazaCheckpoint} durationInFrames={MELAZA_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
