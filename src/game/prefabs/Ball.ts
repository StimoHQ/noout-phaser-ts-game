import { GAME_CONFIGS } from "../main";
import GameScene from "../scenes/GameScene";
import Brick from "./Brick";
import Paddle from "./Paddle";

export enum BallEvents {
	FALL = "FALL",
}

export default class Ball extends Phaser.Physics.Arcade.Sprite {
	declare scene: GameScene;
	declare body: Phaser.Physics.Arcade.Body;

	onPaddle: boolean = true;
	speed: number = 500;
	private offsetFromPaddleY = 25;

	constructor(scene: GameScene, x: number, y: number, texture: string, frame: string) {
		super(scene, x, y, texture, frame);
		scene.add.existing(this);
		scene.physics.add.existing(this);
		this.init();
	}

	private init() {
		this.body.checkCollision.none = true;
		this.setY(this.y - this.offsetFromPaddleY);
		this.createEvents();
		this.createTrailEffect();
	}

	update(_time: number, _delta: number) {
		if (!this.active) return;
		this.handleMovement();
	}

	private createEvents() {
		//On scene Update
		this.scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);

		//OnDestroy
		this.once(Phaser.GameObjects.Events.DESTROY, () => {
			//off scene update
			this.scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
		});
	}

	private handleMovement() {
		if (this.onPaddle) {
			const paddle = this.getPaddle();
			if (paddle) this.setX(paddle.x);
			//Если на платформе, то выходим
			return;
		}

		if (this.getBounds().top > GAME_CONFIGS.screen.height) {
			this.emit(BallEvents.FALL);
			this.resetToPaddle();
			return;
		}
	}

	pushFromPaddle(paddle: Paddle) {
		if (paddle && this.onPaddle) {
			this.setVelocity(0, -this.speed);
			this.onPaddle = false;
			this.body.checkCollision.none = false;
		}
	}

	onCollidePaddle(paddle: Paddle) {
		// 1. Нормализуем точку удара
		const diff = this.x - paddle.x;
		const norm = Phaser.Math.Clamp(diff / (paddle.body!.width / 2), -1, 1);

		// 2. S-образная кривая (медленно в центре, быстро на краях)
		//const curve = Math.sin(norm * (Math.PI / 2));

		// 3. Базовый угол и максимальное отклонение
		const baseAngle = Phaser.Math.DegToRad(90); // строго вверх
		const maxDeviation = Phaser.Math.DegToRad(60); // макс. отклонение от вертикали

		let angle = baseAngle - norm * maxDeviation;

		// 4. Анти-лупинг шум (±3°)
		const noise = Phaser.Math.DegToRad(Phaser.Math.Between(-3, 3));
		angle += noise;

		// 5. Постоянная скорость
		this.setVelocityX(Math.cos(angle) * this.speed);
		this.setVelocityY(-Math.abs(Math.sin(angle) * this.speed));
	}

	onCollideBrick(_brick: Brick) {}

	private createTrailEffect() {
		// Create particles for ball trail
		this.scene.add.particles(0, 0, "assets", {
			frame: "ball1",
			scale: { start: 0.4, end: 0 },
			alpha: { start: 0.3, end: 0 },
			speed: 20,
			lifespan: 1000,
			blendMode: "ADD",
			follow: this,
		});
	}

	resetToPaddle() {
		const paddle = this.getPaddle();
		this.body.checkCollision.none = true;
		this.body.reset(GAME_CONFIGS.screen.center.x, -100);
		this.scene.tweens.add({
			targets: this,
			y: paddle.y - this.offsetFromPaddleY,
			duration: 1000,
			ease: Phaser.Math.Easing.Bounce.Out,
			onComplete: () => {
				this.onPaddle = true;
			},
			onUpdate: (_tween, target) => {
				const ball = target as Ball;
				ball.setX(Phaser.Math.Linear(paddle.x, ball.x, 0.1));
			},
		});
	}

	getPaddle(): Paddle {
		return this.scene.paddle;
	}
}
