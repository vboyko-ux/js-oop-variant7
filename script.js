// ==========================================
// 🛡️ БАЗОВИЙ КЛАС (Інкапсуляція)
// ==========================================
class Character {
    // Приватні поля (недоступні напряму ззовні)
    #health;
    #maxHealth;

    constructor(name, charClass, maxHealth, mana) {
        this.name = name;
        this.charClass = charClass;
        this.level = 1;
        this.experience = 0;
        
        this.#maxHealth = maxHealth;
        this.#health = maxHealth;
        this.mana = mana;
        this.isAlive = true;
    }

    // Геттери для читання приватних полів
    get health() { return this.#health; }
    get maxHealth() { return this.#maxHealth; }

    // Приватний метод розрахунку ухилення
    #calculateDodge() {
        return Math.random() < 0.1; // 10% шанс ухилитися для всіх
    }

    // Загальний метод отримання урону
    takeDamage(amount) {
        if (!this.isAlive) return 0;
        
        if (this.#calculateDodge()) {
            GameUI.log(`${this.name} ухиляється від атаки!`, 'heal');
            return 0;
        }

        this.#health -= amount;
        if (this.#health <= 0) {
            this.#health = 0;
            this.isAlive = false;
            GameUI.log(`☠️ ${this.name} гине в бою!`, 'dead');
        }
        return amount;
    }

    heal(amount) {
        if (!this.isAlive) return;
        this.#health += amount;
        if (this.#health > this.#maxHealth) this.#health = this.#maxHealth;
        GameUI.log(`💊 ${this.name} відновлює ${amount} HP.`, 'heal');
    }

    gainExp(amount) {
        if (!this.isAlive) return;
        this.experience += amount;
        if (this.experience >= 100) {
            this.levelUp();
        }
    }

    levelUp() {
        this.level++;
        this.experience -= 100;
        this.#maxHealth += 20;
        this.#health = this.#maxHealth; // Повне зцілення при левелапі
        GameUI.log(`⭐ ${this.name} досягає ${this.level} рівня!`, 'heal');
    }

    // Статичний метод (Утиліта для порівняння)
    static compareLevels(char1, char2) {
        return char1.level - char2.level;
    }
}

// ==========================================
// ⚔️ КЛАСИ-СПАДКОЄМЦІ (Наслідування та Поліморфізм)
// ==========================================

class Warrior extends Character {
    constructor(name) {
        super(name, 'Warrior', 150, 0); // Виклик конструктора батька
        this.strength = 20;
        this.armor = 10;
    }

    // Поліморфізм: власна реалізація атаки
    attack(target) {
        const damage = Math.max(1, this.strength + Math.floor(Math.random() * 10) - (target.armor || 0));
        GameUI.log(`🛡️ ${this.name} б'є мечем по ${target.name}.`, 'attack');
        const actualDamage = target.takeDamage(damage);
        if (actualDamage > 0) GameUI.log(`🩸 ${target.name} втрачає ${actualDamage} HP.`, 'damage');
        this.gainExp(25);
    }
}

class Mage extends Character {
    constructor(name) {
        super(name, 'Mage', 80, 100);
        this.spellPower = 30;
    }

    attack(target) {
        if (this.mana >= 20) {
            this.mana -= 20;
            const damage = this.spellPower + Math.floor(Math.random() * 15);
            GameUI.log(`🔮 ${this.name} кастує Вогняну Кулю в ${target.name}.`, 'attack');
            const actualDamage = target.takeDamage(damage);
            if (actualDamage > 0) GameUI.log(`🔥 ${target.name} отримує ${actualDamage} магічного урону.`, 'damage');
            this.gainExp(35);
        } else {
            GameUI.log(`💤 ${this.name} не має мани і б'є посохом.`, 'attack');
            target.takeDamage(5);
        }
    }
}

class Rogue extends Character {
    constructor(name) {
        super(name, 'Rogue', 100, 50);
        this.agility = 15;
        this.critChance = 0.3; // 30% кріт
    }

    attack(target) {
        let damage = this.agility + Math.floor(Math.random() * 10);
        let isCrit = Math.random() < this.critChance;
        
        if (isCrit) {
            damage *= 2;
            GameUI.log(`🗡️ КРИТИЧНИЙ УДАР! ${this.name} нападає з тіні на ${target.name}.`, 'damage');
        } else {
            GameUI.log(`🗡️ ${this.name} швидко б'є кинджалом ${target.name}.`, 'attack');
        }
        
        target.takeDamage(damage);
        this.gainExp(30);
    }
}

// ==========================================
// 🎮 GAME MANAGER (Управління станом)
// ==========================================

const Game = {
    characters: [],
    
    addCharacter(name, type) {
        let newChar;
        if (type === 'warrior') newChar = new Warrior(name);
        else if (type === 'mage') newChar = new Mage(name);
        else if (type === 'rogue') newChar = new Rogue(name);
        
        this.characters.push(newChar);
        GameUI.log(`✨ Герой ${name} (${type}) виходить на арену!`, 'heal');
        GameUI.updateArena();
        GameUI.updateSelects();
    },

    getCharacter(name) {
        return this.characters.find(c => c.name === name);
    }
};

// ==========================================
// 🖥️ UI CONTROLLER
// ==========================================

const GameUI = {
    logBox: document.getElementById('battleLog'),
    arena: document.getElementById('arena'),
    attackerSel: document.getElementById('attackerSelect'),
    targetSel: document.getElementById('targetSelect'),

    log(msg, className = '') {
        const div = document.createElement('div');
        div.className = className ? `log-${className}` : '';
        div.innerText = `> ${msg}`;
        this.logBox.appendChild(div);
        this.logBox.scrollTop = this.logBox.scrollHeight;
    },

    updateArena() {
        this.arena.innerHTML = Game.characters.map(char => `
            <div class="char-card char-${char.charClass.toLowerCase()} ${!char.isAlive ? 'dead' : ''}">
                <h3 class="char-name">${char.name} <span style="font-size:0.8rem;color:#f1c40f">Lvl ${char.level}</span></h3>
                <div class="char-class">${char.charClass}</div>
                
                <div class="bar-bg">
                    <div class="bar-fill hp-fill" style="width: ${(char.health / char.maxHealth) * 100}%"></div>
                    <div class="bar-text">${char.health} / ${char.maxHealth} HP</div>
                </div>
                ${char.charClass !== 'Warrior' ? `
                <div class="bar-bg">
                    <div class="bar-fill mp-fill" style="width: ${char.mana}%"></div>
                    <div class="bar-text">${char.mana} MP</div>
                </div>` : ''}
                <div class="bar-bg" style="height: 4px; margin-top: 5px;">
                    <div class="bar-fill xp-fill" style="width: ${char.experience}%"></div>
                </div>
            </div>
        `).join('');
    },

    updateSelects() {
        const options = Game.characters
            .filter(c => c.isAlive)
            .map(c => `<option value="${c.name}">${c.name} (${c.charClass})</option>`)
            .join('');
        this.attackerSel.innerHTML = `<option value="">-- Атакуючий --</option>` + options;
        this.targetSel.innerHTML = `<option value="">-- Ціль --</option>` + options;
    }
};

// ==========================================
// 🎯 ОБРОБНИКИ ПОДІЙ
// ==========================================

document.getElementById('btnCreate').addEventListener('click', () => {
    const name = document.getElementById('charName').value.trim();
    const type = document.getElementById('charClass').value;
    if (!name) return alert('Введіть ім\'я!');
    if (Game.getCharacter(name)) return alert('Ім\'я вже зайняте!');
    
    Game.addCharacter(name, type);
    document.getElementById('charName').value = '';
});

document.getElementById('btnAttack').addEventListener('click', () => {
    const attackerName = GameUI.attackerSel.value;
    const targetName = GameUI.targetSel.value;
    
    if (!attackerName || !targetName) return alert('Оберіть обох бійців!');
    if (attackerName === targetName) return alert('Не можна бити самого себе!');

    const attacker = Game.getCharacter(attackerName);
    const target = Game.getCharacter(targetName);

    attacker.attack(target);
    GameUI.updateArena();
    GameUI.updateSelects();
});

document.getElementById('btnHeal').addEventListener('click', () => {
    const targetName = GameUI.targetSel.value;
    if (!targetName) return alert('Оберіть ціль для зцілення!');
    
    const target = Game.getCharacter(targetName);
    target.heal(50);
    GameUI.updateArena();
});

// Створюємо двох бійців для старту
Game.addCharacter('Geralt', 'warrior');
Game.addCharacter('Yennefer', 'mage');