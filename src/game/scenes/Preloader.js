import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';
import { createEnemySprites } from './game/enemySprites';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        this.add.image(512, 384, 'background');
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);
        const bar = this.add.rectangle(280, 384, 4, 28, 0xffffff).setOrigin(0, 0.5);
        this.load.on('progress', (progress) => {
            bar.width = 4 + (460 * progress);
        });
    }

    preload ()
    {
        this.load.setPath('assets');

        CHARACTERS.forEach(({ id }) => {
            this.load.image(`character-${id}`, `characters/${id}.png`);
        });
    }

    create ()
    {
        createEnemySprites(this.textures);
        CHARACTERS.forEach(({ id }) => {
            const key = `character-${id}-walk`;

            if (!this.textures.exists(key))
            {
                this.createPoseTexture(id, key);
            }

            if (!this.anims.exists(key))
            {
                this.anims.create({
                    key,
                    frames: this.anims.generateFrameNumbers(key, { start: 1, end: 6 }),
                    frameRate: 10,
                    repeat: -1
                });
            }

        });

        this.scene.start('MainMenu');
    }

    createPoseTexture (id, key)
    {
        const source = this.textures.get(`character-${id}`).getSourceImage();
        const strides = [-0.48, -0.32, -0.07, 0.19, 0.03, -0.22];
        const poses = strides.map((stride, index) => ({
            stride, lift: index % 3 === 2 ? -2 : 0
        }));
        poses.push(
            { name: 'rise', stride: 0.3, arm: -1.1, lift: -2 },
            { name: 'fall', stride: -0.24, arm: 0.95 },
            { name: 'strike', stride: 0.18, arm: -1.85 },
            { name: 'recover', stride: 0.12, arm: -1.1 }
        );
        const texture = this.textures.createCanvas(key, 48 * (1 + poses.length), 80);
        const context = texture.getContext();
        const armRegions = {
            'marie-pierre': [{ x: 13, y: 39, width: 7, height: 9 }, { x: 31, y: 39, width: 5, height: 9 }],
            'marc-antoine': [{ x: 11, y: 40, width: 9, height: 12 }, { x: 33, y: 41, width: 6, height: 10 }],
            kevin: [{ x: 12, y: 38, width: 8, height: 12 }, { x: 33, y: 39, width: 6, height: 10 }],
            anthony: [{ x: 13, y: 42, width: 6, height: 14 }, { x: 28, y: 44, width: 6, height: 11 }]
        };
        const arms = armRegions[id];
        const body = document.createElement('canvas');
        body.width = 48;
        body.height = 80;
        const bodyContext = body.getContext('2d');
        bodyContext.drawImage(source, 0, 0);
        arms.forEach(({ x, y, width, height }) => bodyContext.clearRect(x, y, width, height));
        // Prolonger le pantalon sous les mains déplacées, sans recopier les doigts.
        if (id === 'anthony')
        {
            bodyContext.drawImage(source, 25, 48, 3, 7, 28, 48, 3, 7);
            bodyContext.drawImage(source, 19, 51, 2, 5, 17, 51, 2, 5);
        }

        context.imageSmoothingEnabled = false;
        context.drawImage(source, 0, 0);
        texture.add(0, 0, 0, 0, 48, 80);

        poses.forEach(({ name, stride, arm, lift = 0 }, index) => {
            const x = (index + 1) * 48;
            context.save();
            context.beginPath();
            context.rect(x, 0, 48, 80);
            context.clip();
            const swing = (stride + 0.15) * 1.8;

            const drawArm = (armIndex) => {
                const { x: left, y, width, height } = arms[armIndex];
                context.save();
                const pivot = armIndex === 0 ? Math.floor(width / 2) : 1;
                context.translate(x + left + pivot, y + lift);
                context.rotate(armIndex === 0 ? -swing : (arm ?? swing));
                context.drawImage(source, left, y - 1, width, height + 1,
                    -pivot, -1, width, height + 1);
                context.restore();
            };

            drawArm(1);

            const hipY = id === 'anthony' ? 58 : 52;
            [1, 0].forEach((leg) => {
                const hipX = leg === 0 ? 20 : 28;
                const raised = name === 'rise' ? leg === 0 : !name && index % 3 !== 0 && leg === Math.floor(index / 3);
                context.save();
                context.translate(x + hipX, hipY + lift);
                context.transform(1, 0, leg === 0 ? -stride : stride, 1, 0, 0);
                context.drawImage(body, leg * 24, hipY, 24, 80 - hipY,
                    leg * 24 - hipX, -1, 24, 81 - hipY - lift - (raised ? 4 : 0));
                context.restore();
            });

            context.drawImage(body, 0, 0, 48, hipY, x, lift, 48, hipY);
            drawArm(0);
            context.restore();
            texture.add(name ?? index + 1, 0, x, 0, 48, 80);
        });

        texture.refresh();
    }

}
