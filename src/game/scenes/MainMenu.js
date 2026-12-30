import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';
import { createCharacterCards, updateCharacterCards } from './menu/characterCards';
import { createMenuFooter, createMenuHeader } from './menu/presentation';
import { createPlayButton } from './menu/playButton';
import { loadProgression, saveProgression } from '../progression';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.progression = this.registry.get('progression') ?? loadProgression();
        this.registry.set('progression', this.progression);
        this.add.image(512, 384, 'menu-arena');
        createMenuHeader(this);

        this.characterCards = createCharacterCards(this);
        createPlayButton(this);
        const savedId = this.progression.character;
        const savedCharacter = CHARACTERS.find(({ id }) => id === savedId);
        this.selectCharacter(savedCharacter?.unlockWorld <= this.progression.unlockedWorld
            ? savedCharacter : CHARACTERS[0]);
        createMenuFooter(this);
        this.setupKeyboardInput();
    }

    setupKeyboardInput ()
    {
        this.input.keyboard.on('keydown', (event) => {
            const characterIndex = Number.parseInt(event.key, 10) - 1;

            if (characterIndex >= 0 && characterIndex < CHARACTERS.length)
            {
                this.selectCharacter(CHARACTERS[characterIndex]);
            }
            else if (event.key === 'Enter')
            {
                this.startGame();
            }
        });
    }

    selectCharacter (character)
    {
        if (character.unlockWorld > this.progression.unlockedWorld)
        {
            const { lock } = this.characterCards.find(card => card.character === character);
            if (!this.tweens.isTweening(lock))
            {
                this.tweens.add({ targets: lock, angle: 14, duration: 65, yoyo: true, repeat: 2 });
            }
            return;
        }

        this.selectedCharacterId = character.id;
        this.registry.set('selectedCharacter', character.id);
        this.updateCharacterCards();
        const action = this.progression.character ? 'REPRENDRE' : 'JOUER';
        this.playButtonText.setText(`${action}  •  ${character.name.toUpperCase()}`);
    }

    updateCharacterCards ()
    {
        updateCharacterCards(this, this.characterCards);
    }

    startGame ()
    {
        this.progression.character = this.selectedCharacterId;
        saveProgression(this.progression);
        this.scene.start('Game');
    }
}
