import Paddle from "../prefabs/Paddle";
import { GAME_CONFIGS } from "../main";
import Ball, { BallEvents } from "../prefabs/Ball";
import Brick from "../prefabs/Brick";
import countDownEvent from "../utils/countDownEvent";
import GuiScene, { GuiEvents } from "./GuiScene";
import PauseScene, { PauseEvents } from "./PauseScene";
import SelectionScene, { ItemBonus, SelectionEvents } from "./SelectionScene";
import WaveManager, { WaveEvents } from "../managers/WaveManager";

export enum GameEvents {
	GAME_READY = "GAME_READY",
}

export default class GameScene extends Phaser.Scene {
	paddle: Paddle;
	ball: Ball;
	spaceKey: Phaser.Input.Keyboard.Key | undefined;
	tiledMap: Phaser.Tilemaps.Tilemap;
	guiScene: GuiScene;
	pauseScene: PauseScene;
	selectionScene: SelectionScene;
	waveManager: WaveManager;
	lives: number;

	private state: "initializing" | "playing" | "pause" | "selection" | "gameOver";

	constructor() {
		super("GameScene");
		if (import.meta.env.DEV) {
			(window as any).gameScene = this;
		}
	}

	init(data: any) {
		this.setGameState("initializing");
		this.physics.world.setBoundsCollision(true, true, true, false);
		this.time.delayedCall(50, () => {
			this.prepareGame();
			if (data?.isGameOver) {
				this.startGame();
			}
		});
	}

	private prepareGame() {
		this.lives = 2;
		this.createBackground();
		this.createScenes();
		this.createTiledMap();
		this.createPaddle();
		this.createBall();
		this.createWaveManager();
		this.createWave();
		this.createInputs();
		this.createEvents();
		this.createColliders();
		this.events.emit(GameEvents.GAME_READY);
	}

	update(_time: number, _delta: number) {
		if (this.state === "initializing" || this.state === "pause" || this.state === "selection") return;
	}

	startGame() {
		countDownEvent(this, 3, 1000, () => {
			this.setGameState("playing");
			this.waveManager.bricks.startMoveDownEvent();
			this.guiScene.show();
			this.guiScene.updateLives(this.lives);
			this.guiScene.updateWaveProgress(this.waveManager.waveProgress());
		});
	}

	private createWave() {
		this.waveManager.createWave();
	}

	private setGameState(newState: typeof this.state) {
		const curState = this.state;
		if (curState === newState) return;

		let stateIsChanged = false;
		if (newState === "initializing") {
			this.input.enabled = false;
			this.input.keyboard && (this.input.keyboard.enabled = false);
			this.physics.world.pause();
			stateIsChanged = true;
		} else if (newState === "playing") {
			if (curState === "pause") {
				this.setPauseState(false);
				stateIsChanged = true;
			} else if (curState === "initializing") {
				this.input.enabled = true;
				this.input.keyboard && (this.input.keyboard.enabled = true);
				this.physics.world.resume();
				stateIsChanged = true;
			} else if (curState === "selection") {
				this.selectionScene.hide();
				this.ball.resetToPaddle();
				this.waveManager.createWave();
				this.waveManager.bricks.startMoveDownEvent();
				this.guiScene.updateWaveProgress(this.waveManager.waveProgress());
				this.pauseGame(false);
				stateIsChanged = true;
			}
		} else if (newState === "pause") {
			if (curState === "playing") {
				this.setPauseState(true);
				stateIsChanged = true;
			}
		} else if (newState === "selection") {
			if (curState === "playing") {
				this.pauseGame(true);

				this.waveManager.clearWave();

				this.selectionScene.createItems();
				this.selectionScene.show();

				stateIsChanged = true;
			}
		} else if (newState === "gameOver") {
			if (curState === "playing") {
				this.scene.restart({ isGameOver: true });
				stateIsChanged = true;
			}
		}

		if (stateIsChanged) {
			console.log("Set State:", curState, "=>", newState);
			this.state = newState;
		}
	}

	private setPauseState(pause: boolean) {
		if (pause) {
			this.pauseGame(pause);
			this.pauseScene.show();
		} else {
			this.pauseGame(pause);
			this.pauseScene.hide();
		}
	}

	private pauseGame(pause: boolean) {
		if (pause) {
			this.scene.pause();
			this.guiScene.scene.pause();
		} else {
			this.scene.resume();
			this.guiScene.scene.resume();
		}
	}

	private createTiledMap() {
		this.tiledMap = this.make.tilemap({
			key: "templates",
		});
	}

	private createScenes() {
		//GUi
		this.scene.launch("GuiScene");
		this.guiScene = this.scene.get("GuiScene") as GuiScene;
		this.guiScene.hide();
		//Pause
		this.scene.launch("PauseScene");
		this.pauseScene = this.scene.get("PauseScene") as PauseScene;
		this.pauseScene.hide();
		//Selection
		this.scene.launch("SelectionScene");
		this.selectionScene = this.scene.get("SelectionScene") as SelectionScene;
		this.selectionScene.hide();
	}

	private createWaveManager() {
		this.waveManager = new WaveManager(this);
	}

	private createBackground() {
		//this.add.image(0, 0, "background").setOrigin(0, 0);
	}

	private createPaddle() {
		this.paddle = new Paddle(this, GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.height - 50, "assets", "paddle1");
	}

	private createBall() {
		this.ball = new Ball(this, this.paddle.x, this.paddle.y, "assets", "ball1");
	}

	private createInputs() {
		this.spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
	}

	private createEvents() {
		//assign ON events
		const onSpaceKeyUp = () => {
			this.ball.pushFromPaddle(this.paddle);
		};
		const onGuiPausePressed = () => {
			this.setGameState("pause");
		};
		const onGuiContinuePressed = () => {
			this.pauseScene.startHiding(() => {
				this.setGameState("playing");
			});
		};
		const onWaveComplite = () => {
			this.setGameState("selection");
		};
		const onWaveProgressUp = () => {
			this.guiScene.updateWaveProgress(this.waveManager.waveProgress());
		};
		const onBallFall = () => {
			this.lives--;
			this.guiScene.updateLives(this.lives);
			if (this.lives <= 0) {
				this.setGameState("gameOver");
			}
		};
		const onBonusSelect = (bonus: ItemBonus) => {
			console.log(bonus);
			this.ball.speed += bonus.value;
			this.selectionScene.startHiding(() => {
				this.setGameState("playing");
			});
		};

		//Subscribe to events
		this.spaceKey?.on(Phaser.Input.Keyboard.Events.UP, onSpaceKeyUp, this);
		//Gui scene events
		this.guiScene.events.on(GuiEvents.PAUSE_PRESSED, onGuiPausePressed, this);
		//Pause scene events
		this.pauseScene.events.on(PauseEvents.CONTINUE_PRESSED, onGuiContinuePressed, this);
		//Wave Events
		this.waveManager.on(WaveEvents.WAVE_IS_COMPLITE, onWaveComplite, this);
		this.waveManager.on(WaveEvents.PROGRESS_UP, onWaveProgressUp, this);
		//SelectionScene
		this.selectionScene.events.on(SelectionEvents.BONUS_SELECT, onBonusSelect, this);
		//ball
		this.ball.on(BallEvents.FALL, onBallFall, this);

		//unsubscribe to events
		this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
			this.spaceKey?.off(Phaser.Input.Keyboard.Events.UP, onSpaceKeyUp, this);
			//Gui scene events
			this.guiScene.events.off(GuiEvents.PAUSE_PRESSED, onGuiPausePressed, this);
			//Pause scene events
			this.pauseScene.events.off(PauseEvents.CONTINUE_PRESSED, onGuiContinuePressed, this);
			//All Wave Events
			this.waveManager.destroy();
			//SelectionScene
			this.selectionScene.events.off(SelectionEvents.BONUS_SELECT, onBonusSelect, this);
			//ball
			this.ball.off(BallEvents.FALL, onBallFall, this);
			//
		});
	}

	private createColliders() {
		//paddle -> ball
		this.physics.add.collider(this.paddle, this.ball, (paddle, ball) => {
			(ball as Ball).onCollidePaddle(paddle as Paddle);
			(paddle as Paddle).onCollideBall();
		});
		//ball -> bounds
		this.ball.setCollideWorldBounds();
		this.ball.setBounce(1);
		//paddle -> bounds
		this.paddle.setCollideWorldBounds();
		//ball -> brickGroup
		this.physics.add.collider(this.ball, this.waveManager.bricks, (ball, brick) => {
			(ball as Ball).onCollideBrick(brick as Brick);
			(brick as Brick).onCollideBall();
		});
	}

	getState() {
		return this.state;
	}
}
