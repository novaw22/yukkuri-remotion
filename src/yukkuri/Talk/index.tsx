import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {CustomObjects} from '../../../transcripts/CustomObjects';
import {SUBTITLE_HEIGHT_PX, TALK_GAP_FRAMES} from '../../constants';
import {SubtitleWithBackground} from '../../Subtitle/SubtitleBackground';
import {VoiceConfig} from '../yukkuriVideoConfig';

export type TalkProps = {
  voiceConfig: VoiceConfig;
  from?: number;
  meta: {
    talks: VoiceConfig[];
    index: number;
  };
  audioDir?: string;
  disableBackgroundImage?: boolean;
};

const getTalkAudioSrc = (id: string, audioDir?: string) =>
  audioDir
    ? staticFile(`audio/yukkuri/${audioDir}/${id}.wav`)
    : staticFile(`audio/yukkuri/${id}.wav`);

const getDurationInFrames = (voiceConfig: VoiceConfig) =>
  voiceConfig.customDuration ||
  voiceConfig.audioDurationFrames + TALK_GAP_FRAMES;

const getBackgroundVideoDuration = (
  currentTalk: VoiceConfig,
  talks: VoiceConfig[],
  index: number
) => {
  const video = currentTalk.backgroundVideo;

  if (!video) {
    return 0;
  }

  let duration = getDurationInFrames(currentTalk);

  if (video.extendTalksCount) {
    for (let i = 1; i <= video.extendTalksCount; i++) {
      duration += getDurationInFrames(talks[index + i]);
    }
  }
  return duration;
};

export const Talk: React.FC<TalkProps> = ({
  voiceConfig,
  from,
  meta,
  audioDir,
  disableBackgroundImage,
}) => {
  const hasAudio = Boolean(voiceConfig.id) || Boolean(voiceConfig.ids);

  const CustomObject = voiceConfig.customObjectKey
    ? CustomObjects[voiceConfig.customObjectKey]
    : null;

  const durationInFrames = getDurationInFrames(voiceConfig);

  return (
    <>
      {voiceConfig.backgroundImage && !disableBackgroundImage && (
        <Sequence durationInFrames={durationInFrames} from={from || 0}>
          <AbsoluteFill style={backgroundImageWrapperStyle}>
            <Img
              src={staticFile(voiceConfig.backgroundImage)}
              style={{
                ...backgroundImageStyle,
                objectFit: 'cover',
              }}
            />
          </AbsoluteFill>
        </Sequence>
      )}
      <Sequence durationInFrames={durationInFrames} from={from}>
        <SubtitleWithBackground
          subtitle={voiceConfig.textForDisplay || voiceConfig.text}
          speaker={voiceConfig.speaker}
        />
        {hasAudio &&
          (voiceConfig.ids && voiceConfig.ids.length > 0 ? (
            voiceConfig.ids.map((id) => {
              return (
                <Audio key={id} src={getTalkAudioSrc(id, audioDir)} />
              );
            })
          ) : (
            voiceConfig.id ? (
              <Audio src={getTalkAudioSrc(voiceConfig.id, audioDir)} />
            ) : null
          ))}
      </Sequence>

      {voiceConfig.image && (
        <Sequence
          durationInFrames={durationInFrames}
          from={(from || 0) + (voiceConfig.image.from || 0)}
        >
          <div
            style={{
              ...imagePosition,
              backgroundColor: voiceConfig.image.backgroundColor,
            }}
          >
            <Img src={staticFile(voiceConfig.image.src)} style={imageStyle} />
          </div>
        </Sequence>
      )}

      {voiceConfig.audio && (
        <Sequence
          durationInFrames={durationInFrames}
          from={(from || 0) + (voiceConfig.audio.from || 0)}
        >
          <Audio
            src={staticFile(voiceConfig.audio.src)}
            // eslint-disable-next-line
            volume={voiceConfig.audio.volume || 1}
          />
        </Sequence>
      )}

      {voiceConfig.backgroundVideo && (
        <Sequence
          durationInFrames={getBackgroundVideoDuration(
            voiceConfig,
            meta.talks,
            meta.index
          )}
          from={(from || 0) + (voiceConfig.backgroundVideo.from || 0)}
        >
          <div
            style={{
              ...imagePosition,
              backgroundColor: voiceConfig.backgroundVideo.backgroundColor,
            }}
          >
            <OffthreadVideo
              muted
              src={staticFile(voiceConfig.backgroundVideo.src)}
              style={{maxHeight: '100%'}}
            />
          </div>
        </Sequence>
      )}

      {CustomObject && (
        <Sequence durationInFrames={durationInFrames} from={from || 0}>
          <CustomObject />
        </Sequence>
      )}
    </>
  );
};

const VERTICAL_PADDING_PX = 40;
const HORIZONTAL_PADDING_PX = 320;

const imagePosition: React.CSSProperties = {
  position: 'absolute',
  height: `calc(100% - ${SUBTITLE_HEIGHT_PX}px - ${VERTICAL_PADDING_PX * 2}px)`,
  top: VERTICAL_PADDING_PX,
  left: HORIZONTAL_PADDING_PX,
  width: `calc(100% - ${HORIZONTAL_PADDING_PX * 2}px)`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const imageStyle: React.CSSProperties = {
  objectFit: 'contain',
  padding: '40px',
  width: '100%',
  height: '100%',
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
};
