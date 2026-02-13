import * as fs from 'fs';
import * as path from 'path';

function toPascalCase(input: string): string {
  return input
    .split(/[^a-zA-Z0-9]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function createTranscriptTemplate(videoId: string, title: string): string {
  const configName = `${toPascalCase(videoId)}Config`;

  return `import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

export const ${configName}: VideoConfig = {
  audioDir: '${videoId}',
  sections: [
    {
      title: '${title}',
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
          text: 'Hello, this is the first line.',
          speaker: 'reimu',
          id: '${videoId}-1',
          audioDurationFrames: 0,
        },
        {
          text: 'This is the second line.',
          speaker: 'marisa',
          id: '${videoId}-2',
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
`;
}

function createDialogueTemplate(): string {
  return `Reimu: Hello, this is the first line.
Marisa: This is the second line.
Reimu: You can continue to fill in as needed.
`;
}

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, {recursive: true});
  }
}

async function main() {
  const videoId = process.argv[2];
  const title = process.argv[3] || 'Judul Video Baru';

  if (!videoId) {
    console.error(
      'Usage: ts-node scripts/createVideoTemplate.ts <video-id> [title]'
    );
    console.error(
      'Example: ts-node scripts/createVideoTemplate.ts video-001 "Intro TypeScript"'
    );
    process.exit(1);
  }

  const transcriptsDir = 'transcripts';
  const contentDir = 'content';

  ensureDir(transcriptsDir);
  ensureDir(contentDir);

  const transcriptPath = path.join(transcriptsDir, `${videoId}.tsx`);
  const dialoguePath = path.join(contentDir, `${videoId}-dialogue.txt`);

  if (fs.existsSync(transcriptPath)) {
    console.error(`File already exists: ${transcriptPath}`);
    process.exit(1);
  }

  fs.writeFileSync(transcriptPath, createTranscriptTemplate(videoId, title));
  fs.writeFileSync(dialoguePath, createDialogueTemplate());

  console.log('Template files created:');
  console.log(`- ${transcriptPath}`);
  console.log(`- ${dialoguePath}`);
  console.log('');
  console.log('Next steps:');
  console.log(`1. Edit ${transcriptPath}`);
  console.log(`2. (Optional) Convert dialogue -> transcript:`);
  console.log(
    `   npm run generate:transcript -- ${dialoguePath} ${videoId} "${title}"`
  );
  console.log(`3. Generate audio:`);
  console.log(`   npm run generate:audio-from-ts -- ${videoId}.tsx`);
  console.log(`4. Update audio durations:`);
  console.log(
    `   npm run update:audio-durations -- transcripts/${videoId}.tsx`
  );
  console.log(`5. Recalculate timing:`);
  console.log(`   npm run recalculate:timing -- transcripts/${videoId}.tsx`);
}

main().catch(console.error);
