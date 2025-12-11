import { GAME_CONFIGS } from "../main";
import GameScene, { GameEvents } from "./GameScene";

export default class LoadingScene extends Phaser.Scene {
	gameScene: GameScene;
	constructor() {
		super("LoadingScene");
	}

	create() {
		this.add
			.text(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y, "Загрузка...", {
				fontSize: "32px",
				color: "#fff",
			})
			.setOrigin(0.5);

		//Запускаем GameScene в фоне, но не показываем её
		this.scene.launch("GameScene");
		this.gameScene = this.scene.get("GameScene") as GameScene;

		// Ждём событие "готово" от GameScene
		this.gameScene.events.once(GameEvents.GAME_READY, () => {
			this.scene.stop(); // убираем загрузочный экран
			this.gameScene.scene.bringToTop(); // выводим игру на экран
			this.gameScene.startGame();
		});
	}
}
