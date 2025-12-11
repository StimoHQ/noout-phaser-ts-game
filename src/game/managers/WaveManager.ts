import BrickGroup from "../prefabs/BrickGroup";
import GameScene from "../scenes/GameScene";

export enum WaveEvents {
	WAVE_IS_COMPLITE = "WAVE_IS_COMPLITE",
	PROGRESS_UP = "PROGRESS_UP",
}

export default class WaveManager extends Phaser.Events.EventEmitter {
	bricks: BrickGroup;
	scene: GameScene;
	private totalBricks = 0;

	constructor(scene: GameScene) {
		super();
		this.scene = scene;
		this.bricks = new BrickGroup(this.scene);
	}

	private createBricks() {
		const startVisibleZoneY = this.scene!.tiledMap.getObjectLayer("startVisiblePoint")?.objects.find(
			(obj) => obj.name === "startPoint"
		)!.y as number;

		const randomTemplateValue = Phaser.Math.Between(1, 6);
		const layer = this.scene!.tiledMap.getObjectLayer(`template-${randomTemplateValue}`)!;
		this.bricks.createFromLayer(layer, startVisibleZoneY);
		this.totalBricks = this.bricks.getChildren().length;
	}

	private createPowerUps() {}

	private createEvents() {
		this.bricks.getChildren().forEach((brick) => {
			brick.on(Phaser.GameObjects.Events.DESTROY, this.onBrickDestroy, this);
		});
	}

	createWave() {
		this.createBricks();
		this.createPowerUps();
		this.createEvents();
	}

	private onBrickDestroy() {
		this.emit(WaveEvents.PROGRESS_UP);
		if (this.bricks.getChildren().length === 0) {
			this.emit(WaveEvents.WAVE_IS_COMPLITE);
		}
	}

	clearWave() {
		this.bricks?.getChildren().forEach((brick) => {
			brick.destroy();
		});
	}

	waveProgress(): number {
		let curCnt: number;
		try {
			curCnt = this.bricks.getChildren().length;
		} catch {
			curCnt = 0;
		}
		return Phaser.Math.FloorTo(100 - (100 / this.totalBricks) * curCnt);
	}
}
