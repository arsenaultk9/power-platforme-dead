import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';
import { createCharacterCards, updateCharacterCards } from './menu/characterCards';
import { createMenuFooter, createMenuHeader } from './menu/presentation';
import { createPlayButton } from './menu/playButton';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.add.image(512, 384, 'menu-arena');
        createMenuHeader(this);

        this.characterCards = createCharacterCards(this);
        this.selectInitialCharacter();
        this.updateCharacterCards();

        createPlayButton(this);
        this.updatePlayButton();
        createMenuFooter(this);
        this.setupKeyboardInput();
    }

    selectInitialCharacter ()
    {
        const unlockedCharacters = CHARACTERS.filter((character) =>
            character.unlockLevel <= this.getHighestCompletedLevel());
        const savedCharacterId = this.registry.get('selectedCharacter');
        const savedCharacter = unlockedCharacters.find(({ id }) => id === savedCharacterId);
        this.selectedCharacterId = savedCharacter?.id ?? unlockedCharacters[0]?.id ?? null;

        if (this.selectedCharacterId)
        {
            this.registry.set('selectedCharacter', this.selectedCharacterId);
        }
        else
        {
            this.registry.remove('selectedCharacter');
        }
    }

    setupKeyboardInput ()
    {
        this.input.keyboard.on('keydown', (event) => {
            const characterIndex = Number.parseInt(event.key, 10) - 1;

            if (characterIndex >= 0 && characterIndex < CHARACTERS.length)
            {
                const character = CHARACTERS[characterIndex];

                if (this.isCharacterUnlocked(character))
                {
                    this.selectCharacter(character.id);
                }
            }
            else if (event.key === 'Enter')
            {
                this.startGame();
            }
        });
    }

    selectCharacter (characterId)
    {
        const character = CHARACTERS.find(({ id }) => id === characterId);

        if (!character || !this.isCharacterUnlocked(character))
        {
            return;
        }

        this.selectedCharacterId = characterId;
        this.registry.set('selectedCharacter', characterId);
        this.updateCharacterCards();
        this.updatePlayButton();
    }

    updateCharacterCards ()
    {
        updateCharacterCards(this, this.characterCards);
    }

    getHighestCompletedLevel ()
    {
        try
        {
            return Number.parseInt(localStorage.getItem('highestCompletedLevel') ?? '0', 10) || 0;
        }
        catch
        {
            return 0;
        }
    }

    isCharacterUnlocked (character)
    {
        return this.getHighestCompletedLevel() >= character.unlockLevel;
    }

    updatePlayButton ()
    {
        const character = CHARACTERS.find(({ id }) => id === this.selectedCharacterId);

        if (!character || !this.isCharacterUnlocked(character))
        {
            this.playButtonText.setText('AUCUN PERSONNAGE DÉVERROUILLÉ');
            return;
        }

        this.playButtonText.setText(`JOUER  •  ${character.name.toUpperCase()}`);
    }

    startGame ()
    {
        const character = CHARACTERS.find(({ id }) => id === this.selectedCharacterId);

        if (character && this.isCharacterUnlocked(character))
        {
            this.scene.start('Game');
        }
    }
}
