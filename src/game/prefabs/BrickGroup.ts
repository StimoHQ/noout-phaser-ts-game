import GameScene from "../scenes/GameScene";
import Brick from "./Brick";

export default class BrickGroup extends Phaser.Physics.Arcade.Group {
	declare scene: GameScene;
	private moveDownEvent: Phaser.Time.TimerEvent;
	private startVisibleY: number;

	constructor(scene: GameScene) {
		super(scene.physics.world, scene);
		this.init();
	}

	private init() {
		this.createCallback = (obj) => {
			const brick = obj as Brick;
			brick.setImmovable(true);
			brick.disableBody(true, true);
			brick.activateByY(this.startVisibleY);
		};
		this.createMoveDownEvent();
	}

	createFromLayer(layer: Phaser.Tilemaps.ObjectLayer, startVisibleY: number) {
		this.startVisibleY = startVisibleY;
		if (layer.objects.length === 0) return;
		layer.objects.forEach((brickObj) => {
			const brick = new Brick(this.scene, brickObj.x!, brickObj.y!, "assets", "blue1");
			this.add(brick);
		});
	}

	private createMoveDownEvent() {
		if (this.moveDownEvent) return;
		this.moveDownEvent = this.scene.time.addEvent({
			callback: this.moveDownEventTick,
			callbackScope: this,
			delay: 2000,
			loop: true,
			paused: true,
		});
	}

	startMoveDownEvent() {
		if (!this.moveDownEvent) return;
		this.moveDownEvent.paused = false;
	}

	stopMoveDownEvent() {
		if (!this.moveDownEvent) return;
		this.moveDownEvent.paused = true;
	}

	private moveDownEventTick() {
		console.log("move down tick");
		if (this.getChildren().length === 0) {
			this.stopMoveDownEvent();
		} else {
			//Запустим Tween анимацию для смещения элементов группы
			this.getChildren().forEach((brick) => {
				this.scene.tweens.add({
					targets: brick,
					duration: 1000,
					y: `+=20`,
					ease: Phaser.Math.Easing.Back.Out,
					onComplete: () => {
						(brick as Brick).activateByY(this.startVisibleY);
					},
				});
			});
		}
	}
}
