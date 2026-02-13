import * as path from 'path';
import {
  generateAudio,
  checkVoiceVoxStatus,
  SPEAKERS,
} from '../src/utils/voicevox';
import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

async function generateAudioFromTsConfig(configName: string) {
  const isRunning = await checkVoiceVoxStatus();
  if (!isRunning) {
    console.error('Please start VoiceVox engine first!');
    process.exit(1);
  }

  let config: VideoConfig;
  try {
    const configModule = await import(`../transcripts/${configName}`);
    const configKey = Object.keys(configModule).find((key) =>
      key.includes('Config')
    );
    if (!configKey) {
      throw new Error('No config found in module');
    }
    config = configModule[configKey];
  } catch (error) {
    console.error(`Failed to import config: transcripts/${configName}`);
    console.error(error);
    process.exit(1);
  }

  const configBaseName = configName.replace(/\.tsx$/, '');
  const audioDir = config.audioDir || configBaseName;

  console.log(`\nGenerating audio from ${configName}...\n`);

  for (const section of config.sections) {
    console.log(`Section: ${section.title}`);
    console.log(`Total talks: ${section.talks.length}\n`);

    const outputDir = path.join('public', 'audio', 'yukkuri', audioDir);

    for (let i = 0; i < section.talks.length; i++) {
      const talk = section.talks[i];

      if (!talk.text) {
        console.log(`[${i + 1}/${section.talks.length}] Skipped (no text)`);
        continue;
      }

      const talkId = talk.id || `talk-${i + 1}`;
      const outputPath = path.join(outputDir, `${talkId}.wav`);

      console.log(
        `[${i + 1}/${section.talks.length}] "${talk.text.substring(0, 40)}${
          talk.text.length > 40 ? '...' : ''
        }"`
      );
      console.log(`Speaker: ${talk.speaker}, ID: ${talkId}`);

      try {
        if (talk.speaker === 'reimuAndMarisa') {
          const reimuPath = path.join(outputDir, `${talkId}-reimu.wav`);
          const marisaPath = path.join(outputDir, `${talkId}-marisa.wav`);

          await generateAudio(talk.text, reimuPath, {
            speaker: SPEAKERS.reimu,
          });
          await generateAudio(talk.text, marisaPath, {
            speaker: SPEAKERS.marisa,
          });

          const fs = await import('fs');
          fs.copyFileSync(reimuPath, outputPath);
          console.log('Generated for both speakers');
        } else {
          await generateAudio(talk.text, outputPath, {
            speaker: SPEAKERS[talk.speaker as 'reimu' | 'marisa'],
          });
          console.log('Generated');
        }

        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Failed: ${error}`);
      }

      console.log('');
    }
  }

  console.log('Audio generation complete!');
  console.log(`Output: public/audio/yukkuri/${audioDir}/`);
  console.log('Note: Audio files are named by talk ID.');
}

const configName = process.argv[2];
if (!configName) {
  console.error('Usage: ts-node scripts/generateAudioFromTsConfig.ts <config-name>');
  console.error('Examples:');
  console.error('  ts-node scripts/generateAudioFromTsConfig.ts secondvideo.tsx');
  console.error('  ts-node scripts/generateAudioFromTsConfig.ts firstvideo.tsx');
  process.exit(1);
}

generateAudioFromTsConfig(configName).catch(console.error);
