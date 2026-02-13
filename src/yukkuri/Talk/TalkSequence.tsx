import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Talk} from '.';
import {TALK_GAP_FRAMES} from '../../constants';
import {VoiceConfig} from '../yukkuriVideoConfig';

export type Props = {
  totalFrames: number;
  talks: VoiceConfig[];
  fromFramesMap: {[key in number]: number};
  afterMovieFrames?: number;
  audioDir?: string;
};

const getDurationInFrames = (voiceConfig: VoiceConfig) =>
  voiceConfig.customDuration ||
  voiceConfig.audioDurationFrames + TALK_GAP_FRAMES;

type BackgroundRun = {
  src: string;
  from: number;
  durationInFrames: number;
};

const buildBackgroundRuns = (
  talks: VoiceConfig[],
  fromFramesMap: {[key in number]: number}
): BackgroundRun[] => {
  const runs: BackgroundRun[] = [];
  let current: BackgroundRun | null = null;

  for (let i = 0; i < talks.length; i++) {
    const talk = talks[i];
    const src = talk.backgroundImage;
    if (!src) {
      if (current) {
        runs.push(current);
        current = null;
      }
      continue;
    }

    const from = fromFramesMap[i] ?? 0;
    const durationInFrames = getDurationInFrames(talk);

    if (current && current.src === src) {
      current.durationInFrames += durationInFrames;
    } else {
      if (current) {
        runs.push(current);
      }
      current = {src, from, durationInFrames};
    }
  }

  if (current) {
    runs.push(current);
  }

  return runs;
};

export const TalkSequence: React.FC<Props> = ({talks, fromFramesMap, audioDir}) => {
  const backgroundRuns = buildBackgroundRuns(talks, fromFramesMap);

  return (
    <>
      {backgroundRuns.map((run) => (
        <Sequence
          key={`${run.src}-${run.from}`}
          durationInFrames={run.durationInFrames}
          from={run.from}
        >
          <AbsoluteFill style={backgroundImageWrapperStyle}>
            <Img
              src={staticFile(run.src)}
              style={backgroundImageStyle}
            />
          </AbsoluteFill>
        </Sequence>
      ))}
      {talks.map((talk, index) => {
        return (
          <Talk
            key={talk.ids && talks.includes.length > 0 ? talk.ids[0] : talk.id}
            voiceConfig={talk}
            from={fromFramesMap[index]}
            meta={{talks, index}}
            audioDir={audioDir}
            disableBackgroundImage
          />
        );
      })}
    </>
  );
};

const backgroundImageWrapperStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  backgroundColor: 'transparent',
  zIndex: 0,
};

const backgroundImageStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};
