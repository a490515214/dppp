const turtleColors = [
    { name: '黑色', image: '玩具乌龟设计 (4).png', bg: '#f7fafc' },
    { name: '蓝色', image: '玩具乌龟设计 (8).png', bg: '#ebf8ff' },
    { name: '粉色', image: '玩具乌龟设计 (9).png', bg: '#fff5f7' },
    { name: '斑点', image: '玩具乌龟设计 (12).png', bg: '#f7fafc' },
    { name: '紫色', image: '玩具乌龟设计 (13).png', bg: '#faf5ff' },
    { name: '绿色', image: '玩具乌龟设计 (14).png', bg: '#f0fff4' },
    { name: '红色', image: '玩具乌龟设计 (15).png', bg: '#fff5f5' },
    { name: '青色', image: '玩具乌龟设计 (16).png', bg: '#e6fffa' },
    { name: '橙色', image: '玩具乌龟设计 (17).png', bg: '#fffaeb' },
    { name: '棕色', image: '玩具乌龟设计 (18).png', bg: '#fffaf0' },
    { name: '白色', image: '玩具乌龟设计 (20).png', bg: '#f7fafc' },
    { name: '黑色', image: '玩具乌龟设计 (21).png', bg: '#f7fafc' },
    { name: '金色', image: '玩具乌龟设计 (24).png', bg: '#fffaeb' },
    { name: '银色', image: '玩具乌龟设计 (26).png', bg: '#f7fafc' },
    { name: '彩虹', image: '玩具乌龟设计 (28).png', bg: '#f0fff4' },
    { name: '条纹', image: '玩具乌龟设计 (29).png', bg: '#ebf8ff' },
    { name: '混合', image: '玩具乌龟设计 (30).png', bg: '#f7fafc' }
];

let gameState = {
    luckyColor: null,
    remainingBoxes: 10,
    totalBoxes: 10,
    extraBoxesGiven: 0,
    maxExtraBoxes: 20,
    nineGrid: Array(9).fill(null),
    openedTurtles: [],
    rewards: [],
    gamePhase: 'wish'
};

function initGame() {
    gameState = {
        luckyColor: null,
        remainingBoxes: 10,
        totalBoxes: 10,
        extraBoxesGiven: 0,
        maxExtraBoxes: 20,
        nineGrid: Array(9).fill(null),
        openedTurtles: [],
        rewards: [],
        gamePhase: 'wish'
    };
    
    // 显示许愿阶段，隐藏其他阶段
    document.getElementById('wish-phase').classList.remove('hidden');
    document.getElementById('game-phase').classList.add('hidden');
    document.getElementById('end-phase').classList.add('hidden');
    document.getElementById('message-area').innerHTML = '';
    document.getElementById('rewards-list').innerHTML = '';
    document.getElementById('current-turtle').innerHTML = '';
    
    // 渲染颜色选择器
    renderColorSelector();
}

// 播放背景音乐
function playBackgroundMusic() {
    const audio = document.getElementById('background-music');
    if (audio) {
        audio.volume = 0.3; // 设置音量为30%
        audio.play().catch(e => {
            console.log('需要用户交互才能播放音乐');
        });
    }
}

function renderColorSelector() {
    const selector = document.getElementById('color-selector');
    selector.innerHTML = '';
    
    turtleColors.forEach((color, index) => {
        const option = document.createElement('div');
        option.className = 'color-option';
        option.style.background = `linear-gradient(135deg, ${color.bg} 0%, #99999933 100%)`;
        option.innerHTML = `
            <img src="${color.image}" style="width: 80px; height: 80px; object-fit: contain;" />
        `;
        option.addEventListener('click', () => selectLuckyColor(index));
        selector.appendChild(option);
    });
}

function selectLuckyColor(index) {
    gameState.luckyColor = turtleColors[index];
    gameState.gamePhase = 'game';
    
    document.getElementById('wish-phase').classList.add('hidden');
    document.getElementById('game-phase').classList.remove('hidden');
    
    updateDisplay();
    renderNineGrid();
    renderBlindBoxes();
    
    // 播放背景音乐
    playBackgroundMusic();
    
    showMessage('许愿成功！', 'success');
}

function updateDisplay() {
    const luckyDisplay = document.getElementById('lucky-color-display');
    luckyDisplay.innerHTML = `<img src="${gameState.luckyColor.image}" style="width: 40px; height: 40px; object-fit: contain; vertical-align: middle;" />`;
    
    document.getElementById('remaining-boxes').textContent = gameState.remainingBoxes;
    document.getElementById('total-boxes').textContent = gameState.totalBoxes;
    

}

function renderBlindBoxes() {
    const container = document.getElementById('blind-boxes');
    container.innerHTML = '';
    
    for (let i = 0; i < Math.min(gameState.remainingBoxes, 8); i++) {
        const box = document.createElement('div');
        box.className = 'blind-box';
        box.addEventListener('click', openBlindBox);
        container.appendChild(box);
    }
}

function renderNineGrid() {
    const grid = document.getElementById('nine-grid');
    grid.innerHTML = '';
    
    gameState.nineGrid.forEach((turtle, index) => {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.dataset.index = index;
        
        if (turtle) {
            cell.classList.add('has-turtle');
            cell.style.background = turtle.bg;
            cell.innerHTML = `<img src="${turtle.image}" style="width: 80%; height: 80%; object-fit: contain;" />`;
        }
        
        grid.appendChild(cell);
    });
}

function showMessage(text, type = 'info') {
    const area = document.getElementById('message-area');
    const msg = document.createElement('div');
    msg.className = `message ${type}`;
    msg.textContent = text;
    area.appendChild(msg);
    
    setTimeout(() => {
        msg.remove();
    }, 3000);
}

function addReward(text) {
    gameState.rewards.push(text);
    const list = document.getElementById('rewards-list');
    const item = document.createElement('div');
    item.className = 'reward-item';
    item.textContent = text;
    list.insertBefore(item, list.firstChild);
}

function openBlindBox() {
    if (gameState.remainingBoxes <= 0) {
        checkGameEnd();
        return;
    }
    
    // 播放点击盲盒声音
    const clickSound = document.getElementById('click-sound');
    if (clickSound) {
        clickSound.currentTime = 0; // 重置音频到开始
        clickSound.play().catch(e => {
            console.log('播放声音失败:', e);
        });
    }
    
    gameState.remainingBoxes--;
    const randomIndex = Math.floor(Math.random() * turtleColors.length);
    const turtle = { ...turtleColors[randomIndex] };
    
    showCurrentTurtle(turtle);
    gameState.openedTurtles.push(turtle);
    
    setTimeout(() => {
        processTurtle(turtle);
    }, 800);
}

function showCurrentTurtle(turtle) {
    const container = document.getElementById('current-turtle');
    container.innerHTML = '';
    
    const display = document.createElement('div');
    display.className = 'turtle-display';
    display.style.background = turtle.bg;
    display.innerHTML = `<img src="${turtle.image}" style="width: 120px; height: 120px; object-fit: contain;" />`;
    container.appendChild(display);
    
    void display.offsetWidth;
    display.classList.add('show');
}

function canGiveExtraBoxes() {
    return gameState.extraBoxesGiven < gameState.maxExtraBoxes;
}

function giveExtraBoxes(amount, reason) {
    if (!canGiveExtraBoxes()) return 0;
    
    const actualAmount = Math.min(amount, gameState.maxExtraBoxes - gameState.extraBoxesGiven);
    gameState.extraBoxesGiven += actualAmount;
    gameState.remainingBoxes += actualAmount;
    gameState.totalBoxes += actualAmount;
    
    if (actualAmount > 0) {
        showMessage(`🎉 ${reason}，额外获得${actualAmount}个盲盒！`, 'success');
        addReward(`${reason}：+${actualAmount}盲盒`);
    }
    
    return actualAmount;
}

function processTurtle(turtle) {
    let hasMatch = false;
    
    if (turtle.name === gameState.luckyColor.name) {
        giveExtraBoxes(1, '许愿成功');
    }
    
    placeTurtleInGrid(turtle);
    
    const existingIndices = gameState.nineGrid.map((t, i) => t && t.name === turtle.name ? i : -1).filter(i => i !== -1);
    if (existingIndices.length >= 2) {
        hasMatch = true;
        giveExtraBoxes(1, '对对碰');
        
        // 播放配对成功音效
        const matchSound = document.getElementById('match-sound');
        if (matchSound) {
            matchSound.currentTime = 0; // 重置音频到开始
            matchSound.play().catch(e => {
                console.log('播放声音失败:', e);
            });
        }
        
        removeTurtleFromGrid(existingIndices[0]);
        removeTurtleFromGrid(existingIndices[1]);
    }
    
    setTimeout(() => {
        if (!hasMatch) {
            checkAdvancedRewards();
        }
        
        updateDisplay();
        renderBlindBoxes();
        
        if (gameState.remainingBoxes <= 0) {
            setTimeout(() => checkGameEnd(), 500);
        }
    }, 600);
}

function placeTurtleInGrid(turtle) {
    const emptyIndex = gameState.nineGrid.findIndex(t => t === null);
    if (emptyIndex !== -1) {
        gameState.nineGrid[emptyIndex] = turtle;
        renderNineGrid();
    }
}

function removeTurtleFromGrid(index) {
    const cell = document.querySelector(`.grid-cell[data-index="${index}"]`);
    if (cell) {
        cell.classList.add('removing');
    }
    
    setTimeout(() => {
        gameState.nineGrid[index] = null;
        renderNineGrid();
    }, 500);
}

function checkAdvancedRewards() {
    if (gameState.nineGrid.every(t => t !== null)) {
        if (checkQuanJiaFu()) {
            giveExtraBoxes(3, '全家福');
        }
        
        const sanLian = checkSanLian();
        if (sanLian) {
            giveExtraBoxes(3, '三连');
        }
    }
    
    if (gameState.nineGrid.every(t => t === null) && gameState.remainingBoxes === 0) {
        giveExtraBoxes(5, '清台');
    }
}

function checkQuanJiaFu() {
    const filledTurtles = gameState.nineGrid.filter(t => t !== null);
    if (filledTurtles.length < 9) return false;
    
    const colors = new Set(filledTurtles.map(t => t.name));
    return colors.size === 9;
}

function checkSanLian() {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    
    for (const line of lines) {
        const t1 = gameState.nineGrid[line[0]];
        const t2 = gameState.nineGrid[line[1]];
        const t3 = gameState.nineGrid[line[2]];
        
        if (t1 && t2 && t3 && t1.name === t2.name && t2.name === t3.name) {
            return t1.name;
        }
    }
    
    return null;
}

function checkQingTai() {
    return gameState.nineGrid.every(t => t === null);
}

function checkGameEnd() {
    if (gameState.remainingBoxes > 0) return;
    
    gameState.gamePhase = 'end';
    document.getElementById('game-phase').classList.add('hidden');
    document.getElementById('end-phase').classList.remove('hidden');
    
    // 播放结算音效
    const endSound = document.getElementById('end-sound');
    if (endSound) {
        endSound.currentTime = 0; // 重置音频到开始
        endSound.play().catch(e => {
            console.log('播放声音失败:', e);
        });
    }
    
    // 停止背景音乐
    const bgMusic = document.getElementById('background-music');
    if (bgMusic) {
        bgMusic.pause();
    }
    
    const stats = document.getElementById('final-stats');
    stats.innerHTML = `
        <p>🎁 总共获得：<strong>${gameState.totalBoxes}</strong> 个盲盒</p>
        <p>🐢 开出乌龟：<strong>${gameState.openedTurtles.length}</strong> 只</p>
        <p>⭐ 获得奖励：<strong>${gameState.rewards.length}</strong> 次</p>
    `;
}


document.getElementById('restart-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);

initGame();