import { AUTO, Game, Scale, Types } from "phaser";
import BootScene from "./scenes/BootScene";
import GameScene from "./scenes/GameScene";
import PreloadScene from "./scenes/PreloadScene";
import MenuScene from "./scenes/MenuScene";
import LoadingScene from "./scenes/LoadingScene";
import GuiScene from "./scenes/GuiScene";
import PauseScene from "./scenes/PauseScene";
import SelectionScene from "./scenes/SelectionScene";

export function pauseSync(ms: number) {
	const end = Date.now() + ms;
	while (Date.now() < end) {}
}

const WIDTH = 1024;
const HEIGHT = 768;
const ZOOM_FACTOR = 1;

const leftTopCorner = {
	x: (WIDTH - WIDTH / ZOOM_FACTOR) / 2,
	y: (HEIGHT - HEIGHT / ZOOM_FACTOR) / 2,
};
const rightTopCorner = {
	x: WIDTH / ZOOM_FACTOR + leftTopCorner.x,
	y: leftTopCorner.y,
};

const rightBotCorner = {
	x: WIDTH / ZOOM_FACTOR + leftTopCorner.x,
	y: HEIGHT / ZOOM_FACTOR + leftTopCorner.y,
};

const center = {
	x: WIDTH / 2,
	y: HEIGHT / 2,
};

export const GAME_CONFIGS = {
	debug: false,
	screen: {
		width: WIDTH,
		height: HEIGHT,
		center: center,
		leftTopCorner: leftTopCorner,
		rightTopCorner: rightTopCorner,
		rightBotCorner: rightBotCorner,
	},
};

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Types.Core.GameConfig = {
	type: AUTO,
	width: GAME_CONFIGS.screen.width,
	height: GAME_CONFIGS.screen.height,
	parent: "game-container",
	backgroundColor: 0x190d1a,
	scale: {
		mode: Scale.FIT,
		autoCenter: Scale.CENTER_BOTH,
	},
	scene: [BootScene, PreloadScene, MenuScene, LoadingScene, GameScene, GuiScene, PauseScene, SelectionScene],
	physics: {
		default: "arcade",
		arcade: {
			debug: GAME_CONFIGS.debug,
		},
	},
};

const StartGame = (parent: string) => {
	return new Game({ ...config, parent });
};

export default StartGame;
