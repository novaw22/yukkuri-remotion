import {TALK_GAP_FRAMES} from '../constants';
import {getTotalFramesBeforeSection} from './getTotalFramesBeforeSection';
import {getTotalVideoFrames} from './getTotalVideoFrames';
import {VideoConfig} from '../yukkuri/yukkuriVideoConfig';

export type FaceMouthMaps = {
  reimuFaceByFrame: string[];
  marisaFaceByFrame: string[];
  reimuMouthByFrame: string[];
  marisaMouthByFrame: string[];
};

export const buildFaceMouthMaps = (videoConfig: VideoConfig): FaceMouthMaps => {
  const totalFrames = getTotalVideoFrames(videoConfig);

  const reimuFaceByFrame = new Array(totalFrames).fill('default');
  const marisaFaceByFrame = new Array(totalFrames).fill('default');
  const reimuMouthByFrame = new Array(totalFrames).fill('05');
  const marisaMouthByFrame = new Array(totalFrames).fill('05');

  videoConfig.sections.forEach((section, sectionIndex) => {
    const beforeFrames = getTotalFramesBeforeSection(videoConfig, sectionIndex);

    section.talks.forEach((talk, index) => {
      const startFrame = beforeFrames + section.fromFramesMap[index];
      const endFrame = startFrame + talk.audioDurationFrames;
      const endWithGap = endFrame + TALK_GAP_FRAMES;

      for (let i = startFrame; i < endWithGap; i++) {
        if (i < 0 || i >= totalFrames) {
          continue;
        }

        if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'reimu') {
          reimuFaceByFrame[i] = talk.face || 'default';
        }

        if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'marisa') {
          marisaFaceByFrame[i] = talk.face || 'default';
        }
      }

      if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'reimu') {
        if (talk.mouth) {
          for (let i = startFrame; i <= endWithGap; i++) {
            if (i >= 0 && i < totalFrames) {
              reimuMouthByFrame[i] = talk.mouth;
            }
          }
        } else {
          for (let i = startFrame; i <= endFrame; i++) {
            if (i < 0 || i >= totalFrames) {
              continue;
            }

            const cycleIndex = Math.abs(3 - ((i - startFrame) % 6));
            let imageIndex = 6;
            switch (cycleIndex) {
              case 0:
                imageIndex = 0;
                break;
              case 1:
                imageIndex = 2;
                break;
              case 2:
                imageIndex = 4;
                break;
              case 3:
                imageIndex = 6;
                break;
              default:
                imageIndex = 0;
            }
            reimuMouthByFrame[i] = imageIndex.toString().padStart(2, '0');
          }
        }
      }

      if (talk.speaker === 'reimuAndMarisa' || talk.speaker === 'marisa') {
        if (talk.mouth) {
          for (let i = startFrame; i <= endWithGap; i++) {
            if (i >= 0 && i < totalFrames) {
              marisaMouthByFrame[i] = talk.mouth;
            }
          }
        } else {
          for (let i = startFrame; i <= endFrame; i++) {
            if (i < 0 || i >= totalFrames) {
              continue;
            }

            const cycleIndex = Math.abs(3 - ((i - startFrame) % 6));
            let imageIndex = 5;
            switch (cycleIndex) {
              case 0:
                imageIndex = 0;
                break;
              case 1:
                imageIndex = 2;
                break;
              case 2:
                imageIndex = 3;
                break;
              case 3:
                imageIndex = 5;
                break;
              default:
                imageIndex = 0;
            }
            marisaMouthByFrame[i] = imageIndex.toString().padStart(2, '0');
          }
        }
      }
    });
  });

  return {
    reimuFaceByFrame,
    marisaFaceByFrame,
    reimuMouthByFrame,
    marisaMouthByFrame,
  };
};

