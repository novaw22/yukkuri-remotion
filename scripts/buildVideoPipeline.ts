import * as fs from 'fs';
import {spawnSync} from 'child_process';

function run(command: string, args: string[]) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function main() {
  const videoId = process.argv[2];
  const width = process.argv[3];
  const height = process.argv[4];

  if (!videoId) {
    console.error(
      'Usage: ts-node scripts/buildVideoPipeline.ts <video-id> [width] [height]'
    );
    console.error(
      'Example: ts-node scripts/buildVideoPipeline.ts video-k3 1920 1080'
    );
    process.exit(1);
  }

  if ((width && !height) || (!width && height)) {
    console.error('Please provide both width and height, or neither.');
    process.exit(1);
  }

  const transcriptPath = `transcripts/${videoId}.tsx`;
  if (!fs.existsSync(transcriptPath)) {
    console.error(`Transcript not found: ${transcriptPath}`);
    process.exit(1);
  }

  const configName = `${videoId}.tsx`;
  console.log('\n[1/4] Generate audio');
  run('npm', ['run', 'generate:audio-from-ts', '--', configName]);

  console.log('\n[2/4] Update audio durations');
  run('npm', ['run', 'update:audio-durations', '--', transcriptPath]);

  console.log('\n[3/4] Recalculate timing');
  run('npm', ['run', 'recalculate:timing', '--', transcriptPath]);

  console.log('\n[4/4] Register composition');
  const registerArgs = ['run', 'register:composition', '--', videoId];
  if (width && height) {
    registerArgs.push(width, height);
  }
  run('npm', registerArgs);

  console.log('\nPipeline complete.');
  console.log(`Run render separately with: npm run render:video -- ${videoId}`);
}

main();
