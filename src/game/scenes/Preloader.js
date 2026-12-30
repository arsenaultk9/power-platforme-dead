import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.add.image(512, 384, 'background');

        //  A simple progress bar. This is the outline of the bar.
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

        //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
        const bar = this.add.rectangle(512-230, 384, 4, 28, 0xffffff);

        //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
        this.load.on('progress', (progress) => {

            //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
            bar.width = 4 + (460 * progress);

        });
    }

    preload ()
    {
        //  Load the assets for the game - Replace with your own assets
        this.load.setPath('assets');

        this.load.image('logo', 'logo.png');

        CHARACTERS.forEach(({ id }) => {
            this.load.image(`character-${id}`, `characters/${id}.png`);
        });
    }

    create ()
    {
        CHARACTERS.forEach(({ id }) => {
            const key = `character-${id}-walk`;

            if (!this.textures.exists(key))
            {
                this.createWalkTexture(id, key);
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

    createWalkTexture (id, key)
    {
        const source = this.textures.get(`character-${id}`).getSourceImage();
        const texture = this.textures.createCanvas(key, 48 * 7, 80);
        const context = texture.getContext();
        const strides = [-0.45, -0.22, 0.04, 0.45, 0.22, -0.04];
        const armRegions = {
            'marie-pierre': [{ x: 13, y: 36, width: 8, height: 15 }, { x: 32, y: 40, width: 5, height: 12 }],
            'marc-antoine': [{ x: 12, y: 38, width: 10, height: 18 }, { x: 33, y: 43, width: 5, height: 13 }],
            kevin: [{ x: 14, y: 38, width: 9, height: 15 }, { x: 34, y: 40, width: 5, height: 13 }],
            anthony: [{ x: 14, y: 45, width: 8, height: 14 }, { x: 31, y: 46, width: 5, height: 13 }]
        };
        const arms = armRegions[id];
        const body = document.createElement('canvas');
        body.width = 48;
        body.height = 80;
        const bodyContext = body.getContext('2d');
        bodyContext.drawImage(source, 0, 0);
        arms.forEach(({ x, y, width, height }) => bodyContext.clearRect(x, y, width, height));

        context.imageSmoothingEnabled = false;
        context.drawImage(source, 0, 0);
        texture.add(0, 0, 0, 0, 48, 80);

        strides.forEach((stride, index) => {
            const x = (index + 1) * 48;
            const lift = index === 2 || index === 5 ? -1 : 0;

            const drawArm = (armIndex) => {
                const arm = arms[armIndex];
                context.save();
                context.translate(x + arm.x + arm.width / 2, arm.y + lift);
                context.rotate(stride * (armIndex === 0 ? -1.5 : 1.5));
                context.drawImage(source, arm.x, arm.y, arm.width, arm.height,
                    -arm.width / 2, 0, arm.width, arm.height);
                context.restore();
            };

            drawArm(1);

            // Remove the resting hands from the body before drawing articulated limbs.
            [0, 1].forEach((leg) => {
                const hipX = leg === 0 ? 20 : 28;
                context.save();
                context.translate(x + hipX, 49 + lift);
                context.rotate(leg === 0 ? stride : -stride);
                context.drawImage(body, leg * 24, 49, 24, 31,
                    leg * 24 - hipX, 0, 24, 31);
                context.restore();
            });

            context.drawImage(body, 0, 0, 48, 49, x, lift, 48, 49);
            drawArm(0);
            texture.add(index + 1, 0, x, 0, 48, 80);
        });

        texture.refresh();
    }

}
