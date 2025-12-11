import { GAME_CONFIGS } from "../main";

export default class MenuScene extends Phaser.Scene {
	constructor() {
		super("MenuScene");
	}
	create() {
		const playText = this.add
			.text(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y, "Play", { fontSize: "32px", color: "#fff" })
			.setOrigin(0.5);

		playText.setInteractive().on(Phaser.Input.Events.POINTER_DOWN, () => {
			this.scene.start("LoadingScene");
		});
	}
}
