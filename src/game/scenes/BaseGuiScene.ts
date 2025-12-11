export default abstract class BaseGuiScene extends Phaser.Scene {
	constructor(key: string) {
		super(key);
	}

	show() {
		this.scene.wake();
		this.scene.bringToTop();
	}
	hide() {
		this.scene.sleep();
	}
}
