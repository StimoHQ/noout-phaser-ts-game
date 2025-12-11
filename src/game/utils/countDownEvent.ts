import { GAME_CONFIGS } from "../main";

const countDownEvent = (
	scene: Phaser.Scene,
	initialTime: number,
	durationMs: number,
	onComleteCallback: () => void
): Phaser.Time.TimerEvent => {
	const countDownText = scene.add.text(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y, `${initialTime}`);

	scene.tweens.add({
		targets: countDownText,
		scale: [0, 8],
		alpha: [0, 1],
		duration: durationMs - 50,
		repeat: initialTime - 1,
	});

	return scene.time.addEvent({
		delay: durationMs,
		callback: () => {
			initialTime--;
			countDownText.setText(`${initialTime}`);
			if (initialTime <= 0) {
				countDownText.destroy();
				onComleteCallback && onComleteCallback();
			}
		},
		repeat: initialTime - 1,
	});
};

export default countDownEvent;
