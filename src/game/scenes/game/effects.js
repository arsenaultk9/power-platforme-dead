export function playTone (scene, from, to, duration)
{
    const context = scene.sound.context;
    if (!context || context.state !== 'running')
    {
        return;
    }
    const start = context.currentTime;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    volume.gain.setValueAtTime(0.09, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(volume);
    volume.connect(scene.sound.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
}

export function celebrateVictory (scene)
{
    playTone(scene, 330, 1320, 0.65);
    for (let i = 0; i < 16; i++)
    {
        const angle = i * Math.PI / 8;
        const { x, y } = scene.enemy;
        const spark = scene.add.rectangle(x, y, 8, 8, i % 2 ? 0xffce85 : 0x79ffcb).setDepth(82);
        scene.tweens.add({
            targets: spark, x: x + Math.cos(angle) * 130, y: y + Math.sin(angle) * 100,
            angle: 180, alpha: 0, duration: 600, ease: 'Quad.Out',
            onComplete: () => spark.destroy()
        });
    }
}
