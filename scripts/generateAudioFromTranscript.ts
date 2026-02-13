import * as fs from 'fs';
import * as path from 'path';
import {
	generateAudio,
	checkVoiceVoxStatus,
	SPEAKERS,
} from '../src/utils/voicevox';
import {getAudioDurationInSeconds} from 'get-audio-duration';

interface Scene {
	sceneId: number;
	speaker: 'reimu' | 'marisa' | 'reimuAndMarisa';
	text: string;
	audioDuration?: number;
}

interface Transcript {
	videoId: string;
	scenes: Scene[];
}

async function generateAudioForVideo(videoId: string) {
	// Check VoiceVox status
	const isRunning = await checkVoiceVoxStatus();
	if (!isRunning) {
		console.error('Please start VoiceVox engine first!');
		process.exit(1);
	}

	// Load transcript
	const transcriptPath = path.join('transcripts', videoId, 'transcript.json');

	if (!fs.existsSync(transcriptPath)) {
		console.error(`❌ Transcript not found: ${transcriptPath}`);
		process.exit(1);
	}

	const transcript: Transcript = JSON.parse(
		fs.readFileSync(transcriptPath, 'utf8')
	);

	const outputDir = path.join('public', 'audio', 'yukkuri', videoId);

	console.log(`\n🎙️  Generating audio for ${videoId}...`);
	console.log(`Total scenes: ${transcript.scenes.length}\n`);

	// Generate audio for each scene
	for (let i = 0; i < transcript.scenes.length; i++) {
		const scene = transcript.scenes[i];
		const sceneNum = String(scene.sceneId).padStart(2, '0');
		const outputPath = path.join(outputDir, `scene-${sceneNum}.wav`);

		console.log(`[${i + 1}/${transcript.scenes.length}] "${scene.text}"`);

		// Handle dual speaker
		if (scene.speaker === 'reimuAndMarisa') {
			// Generate both
			const reimuPath = path.join(outputDir, `scene-${sceneNum}-reimu.wav`);
			const marisaPath = path.join(outputDir, `scene-${sceneNum}-marisa.wav`);

			await generateAudio(scene.text, reimuPath, {
				speaker: SPEAKERS.reimu,
			});
			await generateAudio(scene.text, marisaPath, {
				speaker: SPEAKERS.marisa,
			});

			// Use reimu as main
			fs.copyFileSync(reimuPath, outputPath);
		} else {
			// Generate audio
			await generateAudio(scene.text, outputPath, {
				speaker: SPEAKERS[scene.speaker],
			});
		}

		// Measure duration
		const duration = await getAudioDurationInSeconds(outputPath);
		scene.audioDuration = duration;

		// Small delay
		await new Promise((resolve) => setTimeout(resolve, 100));
	}

	// Update transcript with durations
	fs.writeFileSync(transcriptPath, JSON.stringify(transcript, null, 2));

	console.log(`\n✅ Audio generation complete!`);
	console.log(`   Output: ${outputDir}`);
	console.log(`   Transcript updated with durations.`);
}

// CLI usage
const videoId = process.argv[2];
if (!videoId) {
	console.error(
		'Usage: ts-node scripts/generateAudioFromTranscript.ts <video-id>'
	);
	console.error('Example: ts-node scripts/generateAudioFromTranscript.ts video-001');
	process.exit(1);
}

generateAudioForVideo(videoId).catch(console.error);
