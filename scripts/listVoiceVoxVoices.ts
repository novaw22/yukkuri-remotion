import {getSpeakers, checkVoiceVoxStatus} from '../src/utils/voicevox';

async function listVoices() {
	// Check VoiceVox status
	const isRunning = await checkVoiceVoxStatus();
	if (!isRunning) {
		console.error('\nPlease start VoiceVox engine first!');
		process.exit(1);
	}

	const speakers: any = await getSpeakers();

	console.log('\n🎤 Available VoiceVox Speakers:\n');
	console.log('=' .repeat(60));

	speakers.forEach((speaker: any) => {
		console.log(`\n${speaker.name} (UUID: ${speaker.speaker_uuid})`);
		speaker.styles.forEach((style: any) => {
			console.log(`  - ${style.name} (ID: ${style.id})`);
		});
	});

	console.log('\n' + '='.repeat(60));
	console.log('\n💡 Update .env file with your preferred speaker IDs:');
	console.log('   VOICEVOX_SPEAKER_REIMU=<id>');
	console.log('   VOICEVOX_SPEAKER_MARISA=<id>\n');
}

listVoices().catch(console.error);
