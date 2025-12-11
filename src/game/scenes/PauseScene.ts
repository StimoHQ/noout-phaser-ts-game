import { GAME_CONFIGS } from "../main";
import countDownEvent from "../utils/countDownEvent";
import DialogScene from "./DialogScene";

export enum PauseEvents {
	CONTINUE_PRESSED = "CONTINUE_PRESSED",
}

export default class PauseScene extends DialogScene {
	private backButton: Phaser.GameObjects.Image;
	private pauseText: Phaser.GameObjects.Text;
	private countDownEvent: Phaser.Time.TimerEvent | undefined;

	constructor() {
		super("PauseScene");
	}

	init() {
		this.createBackButton();
		this.createPauseText();
	}

	show() {
		super.show();
		this.setVisibleItems(true);
	}

	createPauseText() {
		this.pauseText = this.add
			.text(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y - 60, "Пауза", {
				fontSize: "50px",
				color: "#fff",
			})
			.setOrigin(0.5);
	}

	createBackButton() {
		this.backButton = this.add
			.image(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y, "back")
			.setInteractive()
			.setScale(3);

		this.backButton.on(Phaser.Input.Events.POINTER_DOWN, () => {
			this.events.emit(PauseEvents.CONTINUE_PRESSED);
		});
	}

	startHiding(callbackOnComplete: () => void) {
		if (this.countDownEvent) return;
		this.setVisibleItems(false);
		this.countDownEvent = countDownEvent(this, 3, 1000, () => {
			this.countDownEvent = undefined;
			callbackOnComplete();
		});
	}

	private setVisibleItems(visible: boolean) {
		this.pauseText.setVisible(visible);
		this.backButton.setVisible(visible);
	}
}
