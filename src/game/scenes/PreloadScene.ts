import { GAME_CONFIGS } from "../main";

export default class PreloadScene extends Phaser.Scene {
	private progressBar: Phaser.GameObjects.Graphics;
	private progressBox: Phaser.GameObjects.Graphics;
	private progressText: Phaser.GameObjects.Text;

	constructor() {
		super("PreloadScene");
	}

	preload() {
		this.createProgressBar();
		this.createLoadEvents();
		this.loadAssets();
	}

	create() {}

	private createProgressBar() {
		this.progressBar = this.add.graphics();
		this.progressBox = this.add.graphics();
		this.progressText = this.add
			.text(0, -30, "", {
				fontSize: 36,
				fontFamily: "Arial",
				color: "#000000",
			})
			.setOrigin(0.5);
		this.add.container(GAME_CONFIGS.screen.width / 2, GAME_CONFIGS.screen.height / 2, [
			this.progressText,
			this.progressBox,
			this.progressBar,
		]);

		this.progressBox.fillStyle(0x222222, 0.8);
		this.progressBox.fillRect(-160, 0, 320, 50);
	}

	private createLoadEvents() {
		this.load.on(Phaser.Loader.Events.PROGRESS, (val: number) => {
			this.progressText.setText(`Loading: ${Math.round(val * 100)}%`);
			this.progressBar.clear();
			this.progressBar.fillStyle(0x00ff00, 1);
			this.progressBar.fillRect(-150, 10, 300 * val, 30);
		});

		this.load.once(Phaser.Loader.Events.COMPLETE, () => {
			this.progressBar.destroy();
			this.progressBox.destroy();
			this.progressText.destroy();
			this.startGame();

			// const startText = this.add
			// 	.text(GAME_CONFIGS.width / 2, GAME_CONFIGS.height / 2, "Tap to Continue...", {
			// 		fontSize: 50,
			// 		fontFamily: "Arial",
			// 		color: "#000000",
			// 	})
			// 	.setOrigin(0.5)
			// 	.setInteractive()
			// 	.on("pointerup", () => {
			// 		this.startGame();
			// 	});

			// this.tweens.add({
			// 	targets: startText,
			// 	scale: 1.1,
			// 	yoyo: true,
			// 	repeat: -1,
			// 	duration: 600,
			// });
		});
	}

	private startGame() {
		this.scene.stop("BootScene");
		this.scene.start("MenuScene");
	}

	private loadAssets() {
		this.load.setPath("assets");

		this.load.atlas("assets", "breakout.png", "breakout.json");

		this.load.tilemapTiledJSON("templates", "templates.json");

		this.load.image("pause", "pause.png");
		this.load.image("back", "back.png");
	}
}
