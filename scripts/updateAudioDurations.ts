import * as fs from 'fs';
import * as path from 'path';
import {getAudioDurationInSeconds} from 'get-audio-duration';
import {VideoConfig} from '../src/yukkuri/yukkuriVideoConfig';

const FPS = 30;

function resolveAudioPath(audioDir: string, talkId: string): string | null {
  const nested = path.join('public', 'audio', 'yukkuri', audioDir, `${talkId}.wav`);
  if (fs.existsSync(nested)) {
    return nested;
  }

  const legacy = path.join('public', 'audio', 'yukkuri', `${talkId}.wav`);
  if (fs.existsSync(legacy)) {
    return legacy;
  }

  return null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function updateAudioDurations(configPath: string) {
  console.log(`\nUpdating audio durations for ${configPath}...\n`);

  const fileContent = fs.readFileSync(configPath, 'utf8');
  const configModule = await import(`../${configPath}`);
  const configKey = Object.keys(configModule).find((key) =>
    key.includes('Config')
  );
  if (!configKey) {
    throw new Error('No config found in module');
  }
  const config: VideoConfig = configModule[configKey];

  const configBaseName = path.basename(configPath).replace(/\.tsx$/, '');
  const audioDir = config.audioDir || configBaseName;

  let updatedContent = fileContent;
  let totalUpdated = 0;

  for (const section of config.sections) {
    console.log(`Section: ${section.title}`);

    for (let i = 0; i < section.talks.length; i++) {
      const talk = section.talks[i];

      if (!talk.id) {
        console.log(`[${i + 1}/${section.talks.length}] Skipped (no ID)`);
        continue;
      }

      const audioPath = resolveAudioPath(audioDir, talk.id);
      if (!audioPath) {
        console.log(
          `[${i + 1}/${section.talks.length}] Audio not found: ${talk.id}.wav`
        );
        continue;
      }

      const durationSeconds = await getAudioDurationInSeconds(audioPath);
      const durationFrames = Math.round(durationSeconds * FPS);

      const pattern = new RegExp(
        `(id:\\s*['\"]${escapeRegExp(talk.id)}['\"][\\s\\S]*?audioDurationFrames:\\s*)\\d+,`,
        'g'
      );

      const nextContent = updatedContent.replace(pattern, `$1${durationFrames},`);
      if (nextContent !== updatedContent) {
        updatedContent = nextContent;
        totalUpdated++;
        console.log(
          `[${i + 1}/${section.talks.length}] Updated ${talk.id}: ${durationSeconds.toFixed(
            2
          )}s -> ${durationFrames} frames`
        );
      } else {
        if (talk.audioDurationFrames === durationFrames) {
          console.log(
            `[${i + 1}/${section.talks.length}] Unchanged ${talk.id}: already ${durationFrames} frames`
          );
        } else {
          console.log(
            `[${i + 1}/${section.talks.length}] Could not update ${talk.id} (pattern not found)`
          );
        }
      }
    }
  }

  if (totalUpdated > 0) {
    fs.writeFileSync(configPath, updatedContent);
    console.log(`\nUpdated ${totalUpdated} audio durations.`);
    console.log(`Saved: ${configPath}`);
  } else {
    console.log('\nNo durations changed.');
  }
}

const configPath = process.argv[2];
if (!configPath) {
  console.error('Usage: ts-node scripts/updateAudioDurations.ts <config-path>');
  console.error('Examples:');
  console.error('  ts-node scripts/updateAudioDurations.ts transcripts/secondvideo.tsx');
  console.error('  ts-node scripts/updateAudioDurations.ts transcripts/firstvideo.tsx');
  process.exit(1);
}

updateAudioDurations(configPath).catch(console.error);
