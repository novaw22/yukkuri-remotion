import {Composition} from 'remotion';
import {FirstVideoConfig} from '../transcripts/firstvideo';
import {SecondVideoConfig} from '../transcripts/secondvideo';
import {TestConfig} from '../transcripts/test';
import {Test1Config} from '../transcripts/test1';
import {FPS} from './constants';
import {YukkuriVideo} from './YukkuriVideo';
import {loadFont} from './load-fonts';
import {TransitionSpace} from './sozai/TransitionSpace';
import {getTotalVideoFrames} from './utils/getTotalVideoFrames';

export const RemotionRoot: React.FC = () => {
  loadFont();

  return (
    <>
      <Composition
        id="FirstVideo"
        component={YukkuriVideo}
        durationInFrames={getTotalVideoFrames(FirstVideoConfig)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{videoConfig: FirstVideoConfig}}
      />
      <Composition
        id="SecondVideo"
        component={YukkuriVideo}
        durationInFrames={getTotalVideoFrames(SecondVideoConfig)}
        fps={FPS}
        width={1536}
        height={1024}
        defaultProps={{videoConfig: SecondVideoConfig}}
      />
      <Composition
        id="Test"
        component={YukkuriVideo}
        durationInFrames={getTotalVideoFrames(TestConfig)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{videoConfig: {...TestConfig, audioDir: 'test'}}}
      />
      <Composition
        id="Test1"
        component={YukkuriVideo}
        durationInFrames={getTotalVideoFrames(Test1Config)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{videoConfig: {...Test1Config, audioDir: 'test1'}}}
      />
<Composition
        id="TestEncoding"
        component={YukkuriVideo}
        durationInFrames={FirstVideoConfig.sections[0].totalFrames}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{
          videoConfig: {
            ...FirstVideoConfig,
            sections: [FirstVideoConfig.sections[0]],
          },
        }}
      />
      <Composition
        id="TransitionSpace"
        component={TransitionSpace}
        durationInFrames={180}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
