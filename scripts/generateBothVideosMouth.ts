import {FirstVideoConfig} from '../transcripts/firstvideo';
import {SecondVideoConfig} from '../transcripts/secondvideo';
import {getTotalVideoFrames} from '../src/utils/getTotalVideoFrames';
import {TALK_GAP_FRAMES} from '../src/constants';
import {getTotalFramesBeforeSection} from '../src/utils/getTotalFramesBeforeSection';
import * as fs from 'fs';

async function generateCombinedMouthFrameMap() {
  // Get total frames for both videos
  const firstVideoFrames = getTotalVideoFrames(FirstVideoConfig);
  const secondVideoFrames = getTotalVideoFrames(SecondVideoConfig);
  const totalFrames = Math.max(firstVideoFrames, secondVideoFrames);

  console.log(`FirstVideo frames: ${firstVideoFrames}`);
  console.log(`SecondVideo frames: ${secondVideoFrames}`);
  console.log(`Total frames: ${totalFrames}`);

  const ReimuMouthByFrame = new Array(totalFrames).fill('05');
  const MarisaMouthByFrame = new Array(totalFrames).fill('05');

  // Helper function to generate mouth animation for a video config
  function processVideoConfig(videoConfig: any, offsetFrames: number = 0) {
    videoConfig.sections.forEach((section: any, sectionIndex: number) => {
      const beforeFrames = getTotalFramesBeforeSection(videoConfig, sectionIndex);
      section.talks.forEach((talk: any, index: number) => {
        const startFrame = offsetFrames + beforeFrames + section.fromFramesMap[index];

        // Process Reimu
        if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'reimu') {
          if (talk.mouth) {
            for (let i = startFrame; i <= startFrame + talk.audioDurationFrames + TALK_GAP_FRAMES; i++) {
              if (i < totalFrames) ReimuMouthByFrame[i] = talk.mouth;
            }
          } else {
            for (let i = startFrame; i <= startFrame + talk.audioDurationFrames; i++) {
              if (i < totalFrames) {
                const index = Math.abs(3 - ((i - startFrame) % 6));
                let imageIndex = 6;
                switch (index) {
                  case 0: imageIndex = 0; break;
                  case 1: imageIndex = 2; break;
                  case 2: imageIndex = 4; break;
                  case 3: imageIndex = 6; break;
                  default: imageIndex = 0;
                }
                ReimuMouthByFrame[i] = imageIndex.toString().padStart(2, '0');
              }
            }
          }
        }

        // Process Marisa
        if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'marisa') {
          if (talk.mouth) {
            for (let i = startFrame; i <= startFrame + talk.audioDurationFrames + TALK_GAP_FRAMES; i++) {
              if (i < totalFrames) MarisaMouthByFrame[i] = talk.mouth;
            }
          } else {
            for (let i = startFrame; i <= startFrame + talk.audioDurationFrames; i++) {
              if (i < totalFrames) {
                const index = Math.abs(3 - ((i - startFrame) % 6));
                let imageIndex = 5;
                switch (index) {
                  case 0: imageIndex = 0; break;
                  case 1: imageIndex = 2; break;
                  case 2: imageIndex = 3; break;
                  case 3: imageIndex = 5; break;
                  default: imageIndex = 0;
                }
                MarisaMouthByFrame[i] = imageIndex.toString().padStart(2, '0');
              }
            }
          }
        }
      });
    });
  }

  // Process both videos
  // NOTE: Both videos are separate compositions so they both start from frame 0
  console.log('Processing FirstVideo...');
  processVideoConfig(FirstVideoConfig, 0);

  console.log('Processing SecondVideo (overwriting for separate composition)...');
  // SecondVideo is a separate composition, so it uses the same frame indices
  // We need to decide which one takes precedence
  // For now, let's keep FirstVideo data and warn the user

  console.log('\nWARNING: Both videos use the same MouthByFrame array.');
  console.log('This means only ONE can be active at a time.');
  console.log('Currently using FirstVideo mouth data.');
  console.log('\nTo use SecondVideo, we need to regenerate with SecondVideo only.');

  fs.writeFileSync(
    `./transcripts/MouthByFrame.ts`,
    `export const ReimuMouthByFrame = ${JSON.stringify(ReimuMouthByFrame)};
export const MarisaMouthByFrame = ${JSON.stringify(MarisaMouthByFrame)};`
  );

  console.log('\n✅ MouthByFrame.ts generated!');
}

generateCombinedMouthFrameMap();
