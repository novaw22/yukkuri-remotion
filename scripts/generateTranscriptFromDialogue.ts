import * as fs from 'fs';
import * as path from 'path';

interface DialogueLine {
  speaker: 'reimu' | 'marisa';
  text: string;
  face?: string;
}

function parseDialogue(content: string): DialogueLine[] {
  // Handle different line endings and BOM
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const lines = normalizedContent.split('\n').filter(line => line.trim());
  const dialogue: DialogueLine[] = [];

  console.log(`📝 Processing ${lines.length} lines...\n`);

  for (const line of lines) {
    const trimmedLine = line.trim();

    // Try to match Reimu or Marisa (case insensitive, flexible spacing)
    const reimuMatch = trimmedLine.match(/^Reimu\s*:\s*(.+)$/i);
    const marisaMatch = trimmedLine.match(/^Marisa\s*:\s*(.+)$/i);

    if (reimuMatch) {
      // Auto detect question face
      const text = reimuMatch[1].trim();
      const hasQuestion = text.includes('？') || text.includes('?');
      const isExcited = text.includes('！') || text.includes('!');

      let face: string | undefined = undefined;
      if (hasQuestion) face = 'komari';
      else if (isExcited) face = 'kirakira';

      dialogue.push({
        speaker: 'reimu',
        text,
        face,
      });
      console.log(`   ✅ Reimu: ${text.substring(0, 30)}${text.length > 30 ? '...' : ''}`);
    } else if (marisaMatch) {
      dialogue.push({
        speaker: 'marisa',
        text: marisaMatch[1].trim(),
      });
      console.log(`   ✅ Marisa: ${marisaMatch[1].trim().substring(0, 30)}${marisaMatch[1].length > 30 ? '...' : ''}`);
    } else if (trimmedLine) {
      console.log(`   ⚠️  Skipped: ${trimmedLine.substring(0, 40)}...`);
    }
  }

  return dialogue;
}

function generateTranscriptContent(
  videoId: string,
  title: string,
  dialogue: DialogueLine[]
): string {
  const talks = dialogue
    .map((line, index) => {
      const id = `${videoId}-${index + 1}`;
      const faceAttr = line.face ? `\n          face: '${line.face}',` : '';

      return `        {
          text: '${line.text}',
          speaker: '${line.speaker}',
          id: '${id}',${faceAttr}
          audioDurationFrames: 0, // Will be calculated
        }`;
    })
    .join(',\n');

  return `import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

export const ${toCamelCase(videoId)}Config: VideoConfig = {
  audioDir: '${videoId}',
  sections: [
    {
      title: '${title}',
      bgmSrc: '/audio/bgm/bgm.mp3',
      bgmVolume: 0.3,
      backgroundImage: '/bg-image.jpg',
      initialDelayFrames: 30,
      fromFramesMap: {}, // Will be calculated
      talks: [
${talks}
      ],
      totalFrames: 0, // Will be calculated
      kuchipakuMap: {frames: [], amplitude: []},
      reimuKuchipakuMap: {frames: [0], amplitude: [6]},
      marisaKuchipakuMap: {frames: [0], amplitude: [5]},
    },
  ],
};
`;
}

function toCamelCase(str: string): string {
  return str
    .split('-')
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join('');
}

async function main() {
  const dialogueFile = process.argv[2];
  const videoId = process.argv[3];
  const title = process.argv[4];

  if (!dialogueFile || !videoId || !title) {
    console.error('Usage: ts-node scripts/generateTranscriptFromDialogue.ts <dialogue-file> <video-id> <title>');
    console.error('');
    console.error('Example:');
    console.error('  ts-node scripts/generateTranscriptFromDialogue.ts content/dialogue.txt video-001 Judul-Video');
    console.error('');
    console.error('Dialogue file format:');
    console.error('  Reimu: ねえねえ魔理沙');
    console.error('  Marisa: なんだ霊夢');
    console.error('  Reimu: GitHubって何？');
    console.error('  ...');
    process.exit(1);
  }

  // Read dialogue file
  const content = fs.readFileSync(dialogueFile, 'utf8');
  console.log(`\n📖 Reading dialogue from: ${dialogueFile}\n`);

  // Parse dialogue
  const dialogue = parseDialogue(content);
  console.log(`✅ Parsed ${dialogue.length} dialogue lines\n`);

  // Generate transcript
  const transcriptContent = generateTranscriptContent(videoId, title, dialogue);

  // Save to file
  const outputPath = path.join('transcripts', `${videoId}.tsx`);
  fs.writeFileSync(outputPath, transcriptContent);

  console.log(`✅ Transcript generated: ${outputPath}`);
  console.log(`\nNext steps:`);
  console.log(`  1. npm run generate:audio-from-ts ${videoId}.tsx`);
  console.log(`  2. npm run update:audio-durations transcripts/${videoId}.tsx`);
  console.log(`  3. npm run recalculate:timing transcripts/${videoId}.tsx`);
  console.log(`  4. Generate lip sync (create script)`);
  console.log(`  5. Register in Root.tsx`);
  console.log(`  6. npm run start (preview)`);
  console.log(`  7. npx remotion render (render)\n`);
}

main().catch(console.error);

