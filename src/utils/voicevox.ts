/* eslint-disable radix */
import fetch from 'node-fetch';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
require('dotenv').config();

const VOICEVOX_API_URL =
  process.env.VOICEVOX_API_URL || 'http://localhost:50021';

// Speaker IDs (default VOICEVOX speakers)
export const SPEAKERS = {
  reimu: parseInt(process.env.VOICEVOX_SPEAKER_REIMU || '3'),
  marisa: parseInt(process.env.VOICEVOX_SPEAKER_MARISA || '1'),
};

export interface VoiceVoxOptions {
  speaker: number;
  speedScale?: number; // Speech speed (default: 1.0)
  pitchScale?: number; // Pitch (default: 0.0)
  intonationScale?: number; // Intonation (default: 1.0)
  volumeScale?: number; // Volume (default: 1.0)
}

/**
 * Check if VoiceVox engine is running
 */
export async function checkVoiceVoxStatus(): Promise<boolean> {
  try {
    const response = await fetch(`${VOICEVOX_API_URL}/version`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = await response.json();
    console.log(`✅ VoiceVox is running (version: ${data})`);
    return true;
  } catch (error) {
    console.error('❌ VoiceVox is not running!');
    console.error('   Please start VoiceVox engine first.');
    console.error(`   Check: ${VOICEVOX_API_URL}`);
    return false;
  }
}

/**
 * Get list of available speakers
 */
export async function getSpeakers() {
  const response = await fetch(`${VOICEVOX_API_URL}/speakers`);
  // eslint-disable-next-line no-return-await
  return await response.json();
}

/**
 * Generate audio from text
 */
export async function generateAudio(
  text: string,
  outputPath: string,
  options: VoiceVoxOptions
): Promise<void> {
  try {
    // Step 1: Create audio query
    const queryParams = new URLSearchParams({
      text,
      speaker: options.speaker.toString(),
    });

    const queryResponse = await fetch(
      `${VOICEVOX_API_URL}/audio_query?${queryParams}`,
      {method: 'POST'}
    );

    if (!queryResponse.ok) {
      throw new Error(`Query failed: ${queryResponse.statusText}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = await queryResponse.json();

    // Apply options
    if (options.speedScale !== undefined) query.speedScale = options.speedScale;
    if (options.pitchScale !== undefined) query.pitchScale = options.pitchScale;
    if (options.intonationScale !== undefined)
      query.intonationScale = options.intonationScale;
    if (options.volumeScale !== undefined)
      query.volumeScale = options.volumeScale;

    // Step 2: Synthesize audio
    const synthesisResponse = await fetch(
      `${VOICEVOX_API_URL}/synthesis?speaker=${options.speaker}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(query),
      }
    );

    if (!synthesisResponse.ok) {
      throw new Error(`Synthesis failed: ${synthesisResponse.statusText}`);
    }

    // Step 3: Save audio file
    const audioBuffer = await synthesisResponse.buffer();

    // Ensure directory exists
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {recursive: true});
    }

    fs.writeFileSync(outputPath, audioBuffer);
    console.log(`✅ Audio generated: ${outputPath}`);
  } catch (error) {
    console.error(`❌ Failed to generate audio for: "${text}"`);
    throw error;
  }
}

/**
 * Generate audio for multiple texts
 */
export async function generateAudioBatch(
  texts: Array<{
    text: string;
    outputPath: string;
    options?: VoiceVoxOptions;
  }>
): Promise<void> {
  for (let i = 0; i < texts.length; i++) {
    const {text, outputPath, options} = texts[i];
    console.log(
      `[${i + 1}/${texts.length}] Generating: ${path.basename(outputPath)}`
    );

    await generateAudio(text, outputPath, options || {speaker: SPEAKERS.reimu});

    // Small delay to avoid overwhelming the API
    // eslint-disable-next-line no-promise-executor-return
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
