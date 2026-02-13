import * as fs from 'fs';
import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

const TALK_GAP_FRAMES = 30; // Increased from 5 to prevent text overlap

async function recalculateTiming(configPath: string) {
  console.log(`\n🔄 Recalculating timing for ${configPath}...\n`);

  // Import the config
  const configModule = await import(`../${configPath}`);
  const configKey = Object.keys(configModule).find((key) =>
    key.includes('Config')
  );
  if (!configKey) {
    throw new Error('No config found in module');
  }
  const config: VideoConfig = configModule[configKey];

  // Read the TypeScript file as text
  let fileContent = fs.readFileSync(configPath, 'utf8');

  // Process all sections
  for (const section of config.sections) {
    console.log(`📂 Section: ${section.title}`);

    // Calculate fromFramesMap
    const newFromFramesMap: {[key: string]: number} = {};
    let currentFrame = section.initialDelayFrames || 30;

    section.talks.forEach((talk, index) => {
      newFromFramesMap[index.toString()] = currentFrame;
      currentFrame += talk.audioDurationFrames + TALK_GAP_FRAMES;
    });

    // Calculate totalFrames
    const newTotalFrames = currentFrame + (section.afterMovieFrames || 0) + 30; // Add end padding

    console.log(`   Total talks: ${section.talks.length}`);
    console.log(`   Old totalFrames: ${section.totalFrames}`);
    console.log(`   New totalFrames: ${newTotalFrames}`);
    console.log(
      `   Difference: ${newTotalFrames - section.totalFrames} frames`
    );

    // Update fromFramesMap in file
    const oldFromFramesMap = JSON.stringify(section.fromFramesMap, null, 8)
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n');

    const newFromFramesMapStr = JSON.stringify(newFromFramesMap, null, 8)
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n');

    // Replace fromFramesMap
    const fromFramesPattern = /fromFramesMap:\s*\{[^}]*\}/s;
    fileContent = fileContent.replace(
      fromFramesPattern,
      `fromFramesMap: ${newFromFramesMapStr}`
    );

    // Replace totalFrames
    const totalFramesPattern = new RegExp(
      `totalFrames:\\s*${section.totalFrames},`
    );
    fileContent = fileContent.replace(
      totalFramesPattern,
      `totalFrames: ${newTotalFrames},`
    );

    console.log(`   ✅ Updated fromFramesMap and totalFrames\n`);
  }

  // Save updated file
  fs.writeFileSync(configPath, fileContent);
  console.log(`✅ Timing recalculated!`);
  console.log(`   Saved: ${configPath}`);
}

// CLI usage
const configPath = process.argv[2];
if (!configPath) {
  console.error('Usage: ts-node scripts/recalculateTiming.ts <config-path>');
  console.error('');
  console.error('Examples:');
  console.error(
    '  ts-node scripts/recalculateTiming.ts transcripts/secondvideo.tsx'
  );
  console.error(
    '  ts-node scripts/recalculateTiming.ts transcripts/firstvideo.tsx'
  );
  process.exit(1);
}

recalculateTiming(configPath).catch(console.error);
