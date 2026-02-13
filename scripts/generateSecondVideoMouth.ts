import {SecondVideoConfig} from '../transcripts/secondvideo';
import {generateMouthFrameMap} from './generateMouthFrameMap';
import {generateFaceFrameMap} from './generateFaceFrameMap';

(async () => {
  console.log('Generating MouthByFrame for SecondVideo...');
  await generateMouthFrameMap(SecondVideoConfig);
  await generateFaceFrameMap(SecondVideoConfig);
  console.log('Done!');
})();
