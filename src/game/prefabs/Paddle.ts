import GameScene from "../scenes/GameScene";

export default class Paddle extends Phaser.Physics.Arcade.Sprite {
	declare scene: GameScene;
	private cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
	private speedX: number = 500;
	private bounceForce = 15;
	private bounceTween: Phaser.Tweens.Tween;

	constructor(scene: GameScene, x: number, y: number, texture: string, frame: string) {
		super(scene, x, y, texture, frame);
		scene.add.existing(this);
		scene.physics.add.existing(this);
		this.init();
	}

	private init() {
		this.setScale(1, 1);
		this.setImmovable();
		this.createInputs();
		this.createEvents();
	}

	update(_time: number, _delta: number) {
		if (!this.active) return;
		this.handleInputCursors();
	}

	private createInputs() {
		this.cursors = this.scene.input.keyboard?.createCursorKeys();
	}

	private createEvents() {
		//On scene Update
		this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);

		//OnDestroy
		this.once(Phaser.GameObjects.Events.DESTROY, () => {
			//off scene update
			this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
			this.removeAllListeners();
		});
	}

	private handleInputCursors() {
		const left = this.cursors?.left;
		const right = this.cursors?.right;

		if (left?.isDown) {
			this.setVelocityX(-this.speedX);
		} else if (right?.isDown) {
			this.setVelocityX(this.speedX);
		} else {
			this.setVelocityX(0);
		}
	}

	onCollideBall() {
		if (this.bounceTween && this.bounceTween.isPlaying()) return;
		this.bounceTween = this.scene.tweens.add({
			targets: this,
			y: this.y + this.bounceForce,
			yoyo: true,
			duration: 100,
		});
	}
}
