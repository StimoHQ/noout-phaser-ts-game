import { GAME_CONFIGS } from "../main";
import GameScene from "../scenes/GameScene";

export default class Brick extends Phaser.Physics.Arcade.Sprite {
	declare scene: GameScene;

	constructor(scene: GameScene, x: number, y: number, texture: string, frame: string) {
		super(scene, x, y, texture, frame);
		scene.add.existing(this);
		scene.physics.add.existing(this);
		this.init();
	}

	private init() {
		//this.scene.layers.mainLayer.add(this, true);
		this.setOrigin(0);
		this.createEvents();
	}

	protected preUpdate(time: number, delta: number) {
		super.preUpdate(time, delta);
		if (this.getBounds().top > GAME_CONFIGS.screen.height) {
			this.crush();
			return;
		}
	}

	private createEvents() {
		this.once(Phaser.GameObjects.Events.DESTROY, () => {
			this.scene.tweens.killTweensOf(this);
		});
	}

	onCollideBall() {
		this.crush();
	}

	activateByY(targetY: number) {
		targetY <= this.y && !this.active && this.enableBody(true, this.x, this.y, true, true);
	}

	crush() {
		this.destroy();
	}
}
