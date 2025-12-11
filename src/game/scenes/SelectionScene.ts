import { GAME_CONFIGS } from "../main";
import countDownEvent from "../utils/countDownEvent";
import DialogScene from "./DialogScene";

export enum SelectionEvents {
	BONUS_SELECT = "BONUS_SELECT",
}

export type ItemBonus = {
	entity: "ball" | "paddle";
	type: string;
	value: number;
	label: {
		text: string;
		color: number;
	};
};

export default class SelectionScene extends DialogScene {
	private mainContainer: Phaser.GameObjects.Container;
	private selectedBonus: ItemBonus | null = null;
	private countDownEvent: Phaser.Time.TimerEvent | undefined;

	constructor() {
		super("SelectionScene");
	}

	init() {
		this.mainContainer = this.add.container(GAME_CONFIGS.screen.center.x, GAME_CONFIGS.screen.center.y);
	}

	createItems() {
		this.mainContainer.removeAll(true);
		//Настройки Прямоугольника
		const rectWidth = 300;
		const rectHeight = 400;
		const spacing = 40; // расстояние между прямоугольниками
		// Функция для создания прямоугольника
		const makeItem = (bonus: ItemBonus) => {
			// Вложенный контейнер для прямоугольника и текста
			const item = this.add.container(0, 0);

			// Прямоугольник
			const rect = this.add
				.graphics()
				.fillStyle(bonus.label.color, 1)
				.fillRect(-rectWidth / 2, -rectHeight / 2, rectWidth, rectHeight);

			// Текст по центру
			const text = this.add
				.text(0, 0, bonus.label.text, {
					fontFamily: "Arial",
					fontSize: "20px",
					color: "#000000",
					align: "center",
				})
				.setOrigin(0.5);

			item.add([rect, text]);

			item.setSize(rectWidth, rectHeight);

			item.setInteractive().on(Phaser.Input.Events.POINTER_UP, () => {
				this.selectBonus(bonus);
			});

			return item;
		};

		const makeConfirmButton = () => {
			const width = 100;
			const height = 50;
			// Вложенный контейнер для прямоугольника и текста
			const item = this.add.container(0, 0);

			// Прямоугольник
			const rect = this.add
				.graphics()
				.fillStyle(0xffffff, 1)
				.fillRect(-width / 2, -height / 2, width, height);

			// Текст по центру
			const text = this.add
				.text(0, 0, "Выбрать", {
					fontFamily: "Arial",
					fontSize: "20px",
					color: "#000000",
					align: "center",
				})
				.setOrigin(0.5);

			item.add([rect, text]);

			item.setSize(width, height);

			item.setInteractive().on(Phaser.Input.Events.POINTER_UP, this.confirmBonus, this);

			return item;
		};

		const rect1 = makeItem({
			entity: "ball",
			type: "speed",
			value: 250,
			label: { text: "+250speed", color: 0xff0000 },
		});
		rect1.x = -(rectWidth + spacing);

		const rect2 = makeItem({
			entity: "ball",
			type: "speed",
			value: -250,
			label: { text: "-250speed", color: 0x00ff00 },
		});
		rect2.x = 0;

		const rect3 = makeItem({ entity: "ball", type: "speed", value: 0, label: { text: "Nothing!", color: 0x0000ff } });
		rect3.x = rectWidth + spacing;

		// confirm button
		const confirmButton = makeConfirmButton();
		confirmButton.x = rect2.x;
		confirmButton.y = rectHeight / 2 + 40;

		this.mainContainer.add([rect1, rect2, rect3, confirmButton]);
	}

	private selectBonus(bonus: ItemBonus) {
		this.selectedBonus = bonus;
	}

	private confirmBonus() {
		if (!this.selectedBonus) return;
		this.events.emit(SelectionEvents.BONUS_SELECT, this.selectedBonus);
		this.selectedBonus = null;
	}

	startHiding(callbackOnComplete: () => void) {
		if (this.countDownEvent) return;
		this.mainContainer.removeAll(true);
		this.countDownEvent = countDownEvent(this, 3, 1000, () => {
			this.countDownEvent = undefined;
			callbackOnComplete();
		});
	}
}
