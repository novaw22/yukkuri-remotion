import * as fs from 'fs';
import * as path from 'path';

function toPascalCase(input: string): string {
  return input
    .split(/[^a-zA-Z0-9]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function insertImport(rootContent: string, importLine: string): string {
  const transcriptImportPattern = /^import\s+\{[^}]+\}\s+from\s+'\.\.\/transcripts\/.+';\r?$/gm;
  const imports = [...rootContent.matchAll(transcriptImportPattern)];

  if (imports.length === 0) {
    throw new Error('No transcript imports found in src/Root.tsx');
  }

  const lastImport = imports[imports.length - 1];
  const insertAt = (lastImport.index ?? 0) + lastImport[0].length;
  return `${rootContent.slice(0, insertAt)}\n${importLine}${rootContent.slice(insertAt)}`;
}

function insertComposition(rootContent: string, compositionBlock: string): string {
  const findCompositionStart = (targetId: string): number => {
    const blockRegex = /<Composition[\s\S]*?\/>/g;
    let match: RegExpExecArray | null;

    while ((match = blockRegex.exec(rootContent)) !== null) {
      if (new RegExp(`id\\s*=\\s*"${escapeRegExp(targetId)}"`).test(match[0])) {
        return match.index;
      }
    }

    return -1;
  };

  const markerIndex = findCompositionStart('TestEncoding');
  if (markerIndex !== -1) {
    return `${rootContent.slice(0, markerIndex)}${compositionBlock}${rootContent.slice(markerIndex)}`;
  }

  const fallbackIndex = findCompositionStart('TransitionSpace');
  if (fallbackIndex !== -1) {
    return `${rootContent.slice(0, fallbackIndex)}${compositionBlock}${rootContent.slice(fallbackIndex)}`;
  }

  const fragmentCloseIndex = rootContent.indexOf('</>');
  if (fragmentCloseIndex !== -1) {
    return `${rootContent.slice(0, fragmentCloseIndex)}${compositionBlock}${rootContent.slice(fragmentCloseIndex)}`;
  }

  throw new Error('Could not find insertion point for Composition block in src/Root.tsx');
}

async function main() {
  const videoId = process.argv[2];
  const widthArg = process.argv[3];
  const heightArg = process.argv[4];

  if (!videoId) {
    console.error('Usage: ts-node scripts/registerComposition.ts <video-id> [width] [height]');
    console.error('Example: ts-node scripts/registerComposition.ts video-001 1920 1080');
    process.exit(1);
  }

  const width = widthArg ? Number(widthArg) : 1920;
  const height = heightArg ? Number(heightArg) : 1080;

  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    console.error('Width and height must be numbers.');
    process.exit(1);
  }

  const rootPath = path.join('src', 'Root.tsx');
  const transcriptPath = path.join('transcripts', `${videoId}.tsx`);

  if (!fs.existsSync(transcriptPath)) {
    console.error(`Transcript not found: ${transcriptPath}`);
    process.exit(1);
  }

  if (!fs.existsSync(rootPath)) {
    console.error(`Root file not found: ${rootPath}`);
    process.exit(1);
  }

  const baseName = toPascalCase(videoId);
  const configName = `${baseName}Config`;
  const compositionId = baseName;
  const importLine = `import {${configName}} from '../transcripts/${videoId}';`;

  const transcriptContent = fs.readFileSync(transcriptPath, 'utf8');
  if (!new RegExp(`export\\s+const\\s+${escapeRegExp(configName)}\\s*:`).test(transcriptContent)) {
    console.error(
      `Expected export '${configName}' not found in ${transcriptPath}. ` +
        'Please ensure the config export name matches your video id.'
    );
    process.exit(1);
  }

  let rootContent = fs.readFileSync(rootPath, 'utf8');

  if (new RegExp(`id=\"${escapeRegExp(compositionId)}\"`).test(rootContent)) {
    console.log(`Composition '${compositionId}' already exists in ${rootPath}.`);
    return;
  }

  if (!rootContent.includes(importLine)) {
    rootContent = insertImport(rootContent, importLine);
  }

  const compositionBlock =
`      <Composition
        id="${compositionId}"
        component={YukkuriVideo}
        durationInFrames={getTotalVideoFrames(${configName})}
        fps={FPS}
        width={${width}}
        height={${height}}
        defaultProps={{videoConfig: {...${configName}, audioDir: '${videoId}'}}}
      />
`;

  rootContent = insertComposition(rootContent, compositionBlock);
  fs.writeFileSync(rootPath, rootContent);

  console.log('Composition registered successfully:');
  console.log(`- id: ${compositionId}`);
  console.log(`- config: ${configName}`);
  console.log(`- root: ${rootPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
