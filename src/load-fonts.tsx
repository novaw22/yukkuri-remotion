import {continueRender, delayRender, staticFile} from 'remotion';

export function loadFont() {
	const waitForFont = delayRender('load-font');

	// During rendering in environments without a DOM, skip font loading.
	if (typeof document === 'undefined' || typeof FontFace === 'undefined') {
		continueRender(waitForFont);
		return;
	}

	// Const font = new FontFace(
	// 	`GenshinGothic`,
	// 	`url(${staticFile(
	// 		'font/genshingothic/GenShinGothic-Heavy.ttf'
	// 	)}) format('opentype')`
	// );

	const font = new FontFace(
		`GenshinGothic`,
		`url(${staticFile(
			'font/LanobePOPv2/LightNovelPOPv2.otf'
		)}) format('opentype')`
	);

	font
		.load()
		.then(() => {
			document.fonts.add(font);
		})
		.catch((err) => {
			console.warn('Error loading font', err);
		})
		.finally(() => {
			continueRender(waitForFont);
		});
}
