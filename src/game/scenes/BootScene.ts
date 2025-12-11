import { Scene } from "phaser";

export default class BootScene extends Scene {
	constructor() {
		super("BootScene");
	}

	preload() {
		this.load.setPath("assets");
		this.load.image("background", "bg.png");
	}

	create() {
		//this.add.image(0, 0, "background").setOrigin(0, 0);
		this.scene.launch("PreloadScene");
	}
}
