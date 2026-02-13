import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

export const VideoTemplateConfig: VideoConfig = {
  audioDir: 'video-template',
  sections: [
    {
      title: 'Template Section',
      bgmSrc: '/audio/bgm/bgm.mp3',
      bgmVolume: 0.3,
      backgroundImage: '/bg-image.jpg',
      initialDelayFrames: 30,
      fromFramesMap: {
        '0': 30,
        '1': 95,
      },
      talks: [
        {
          text: 'This is first sentence.',
          speaker: 'reimu',
          id: 'video-template-1',
          audioDurationFrames: 0,
        },
        {
          text: 'This is second sentence.',
          speaker: 'marisa',
          id: 'video-template-2',
          audioDurationFrames: 0,
        },
      ],
      totalFrames: 300,
      kuchipakuMap: {frames: [], amplitude: []},
      reimuKuchipakuMap: {frames: [0], amplitude: [6]},
      marisaKuchipakuMap: {frames: [0], amplitude: [5]},
      beforeMovieFrames: 0,
      afterMovieFrames: 0,
    },
  ],
};
