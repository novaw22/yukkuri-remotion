import {generateFaceFrameMap} from './generateFaceFrameMap';
import {generateMouthFrameMap} from './generateMouthFrameMap';
import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

async function generateFromTsConfig(configName: string) {
  let config: VideoConfig;
  try {
    const configModule = await import(`../transcripts/${configName}`);
    const configKey = Object.keys(configModule).find((key) =>
      key.includes('Config')
    );
    if (!configKey) {
      throw new Error('No config export found.');
    }
    config = configModule[configKey];
  } catch (error) {
    console.error(`Failed to import transcripts/${configName}`);
    throw error;
  }

  console.log(`Generating FaceByFrame and MouthByFrame from ${configName}...`);
  await generateMouthFrameMap(config);
  await generateFaceFrameMap(config);
  console.log('Done.');
}

const configName = process.argv[2];
if (!configName) {
  console.error(
    'Usage: ts-node scripts/generateMouthFromTsConfig.ts <config-name>'
  );
  console.error('Example: ts-node scripts/generateMouthFromTsConfig.ts test.tsx');
  process.exit(1);
}

generateFromTsConfig(configName).catch((error) => {
  console.error(error);
  process.exit(1);
});

