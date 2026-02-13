import {spawnSync} from 'child_process';

function toPascalCase(input: string): string {
  return input
    .split(/[^a-zA-Z0-9]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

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
  if (!videoId) {
    console.error('Usage: ts-node scripts/renderVideo.ts <video-id>');
    console.error('Example: ts-node scripts/renderVideo.ts test');
    process.exit(1);
  }

  const compositionId = toPascalCase(videoId);
  const outputPath = `out/${videoId}.mp4`;

  run('npx', ['remotion', 'render', compositionId, outputPath]);
  console.log(`Rendered: ${outputPath}`);
}

main();

