import { GAME_CONFIGS } from "../main";
import BaseGuiScene from "./BaseGuiScene";

export enum GuiEvents {
	PAUSE_PRESSED = "PAUSE_PRESSED",
}

export default class GuiScene extends BaseGuiScene {
	private pauseButton: Phaser.GameObjects.Image;
	private lives: Phaser.GameObjects.Container;
	private waveProgress: Phaser.GameObjects.Container;

	constructor() {
		super("GuiScene");
		if (import.meta.env.DEV) {
			(window as any).guiScene = this;
		}
	}

	init() {
		this.createPause();
		this.createLivesCointainer();
		this.createWaveProgressContainer();
	}

	private createWaveProgressContainer() {
		const offset = { x: 10, y: 10 };
		this.waveProgress = this.add.container(GAME_CONFIGS.screen.center.x, 20);
		const text = this.add
			.text(0, 0, "", {
				fontSize: "20px",
				color: "#fff",
			})
			.setOrigin(0.5);
		this.waveProgress.add(text);
	}

	private createPause() {
		const offset = { x: 10, y: 10 };
		this.pauseButton = this.add
			.image(GAME_CONFIGS.screen.rightTopCorner.x - offset.x, GAME_CONFIGS.screen.rightTopCorner.y + offset.y, "pause")
			.setOrigin(1, 0)
			.setScale(2)
			.setInteractive();

		this.pauseButton.on(Phaser.Input.Events.POINTER_DOWN, () => {
			this.events.emit(GuiEvents.PAUSE_PRESSED);
		});

		this.pauseButton.on(Phaser.Input.Events.POINTER_OVER, () => {});
		this.pauseButton.on(Phaser.Input.Events.POINTER_OUT, () => {});
	}

	private createLivesCointainer() {
		const offset = { x: 10, y: 10 };
		this.lives = this.add.container(
			GAME_CONFIGS.screen.leftTopCorner.x + offset.x,
			GAME_CONFIGS.screen.leftTopCorner.y + offset.y
		);
		const text = this.add
			.text(0, 0, "", {
				fontSize: "20px",
				color: "#fff",
			})
			.setOrigin(0);
		this.lives.add(text);
	}

	updateLives(lives: number) {
		(this.lives.getAt(0) as Phaser.GameObjects.Text).setText(`Lives: ${lives}`);
	}

	updateWaveProgress(progressPercent: number) {
		(this.waveProgress.getAt(0) as Phaser.GameObjects.Text).setText(`${progressPercent}%`);
	}
}
