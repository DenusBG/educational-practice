const habitInput = document.getElementById('habit-input');
const habitType = document.getElementById('habit-type');
const habitDays = document.getElementById('habit-days');
const addBtn = document.getElementById('add-btn');
const habitsList = document.getElementById('habits-list');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const circularProgress = document.getElementById('circular-progress');
const progressValue = document.getElementById('progress-value');
const statsText = document.getElementById('stats-text');

// Завантажуємо звички
let habits = JSON.parse(localStorage.getItem('dailySparkHabits')) || [];

// Логіка вкладок
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});

function saveHabits() {
    localStorage.setItem('dailySparkHabits', JSON.stringify(habits));
}

// Додавання нової звички
addBtn.addEventListener('click', () => {
    const habitName = habitInput.value.trim();
    const daysCount = parseInt(habitDays.value);

    if (habitName === '') {
        alert('Введіть назву звички!');
        return;
    }
    if (!daysCount || daysCount < 1) {
        alert('Введіть коректну кількість днів (мінімум 1)!');
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: habitName,
        type: habitType.value,
        targetDays: daysCount,
        startDate: new Date().toISOString(),
        completedDates: []
    };
    
    habits.push(newHabit);
    habitInput.value = '';
    
    saveHabits();
    renderHabits();
    updateStats();
});

// Додавання на Enter
habitInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addBtn.click();
});

// Функція кліку по дню (без стрибків сторінки)
function toggleDay(element, habitId, date) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const dateIndex = habit.completedDates.indexOf(date);
    
    if (dateIndex > -1) {
        // Знімаємо відмітку
        habit.completedDates.splice(dateIndex, 1);
        element.classList.remove('completed');
        element.innerHTML = '';
    } else {
        // Ставимо відмітку
        habit.completedDates.push(date);
        element.classList.add('completed');
        element.innerHTML = '✓';
    }
    
    saveHabits();
    updateStats();
}

function deleteHabit(habitId) {
    if (confirm('Видалити цю звичку?')) {
        habits = habits.filter(h => h.id !== habitId);
        saveHabits();
        renderHabits();
        updateStats();
    }
}

// Головна функція малювання
function renderHabits() {
    habitsList.innerHTML = '';
    
    habits.forEach(habit => {
        const habitCard = document.createElement('div');
        habitCard.className = 'habit-card';

        const tagClass = habit.type === 'good' ? 'good' : 'bad';
        const tagText = habit.type === 'good' ? 'Корисна' : 'Позбутися';

        const headerDiv = document.createElement('div');
        headerDiv.className = 'habit-header';
        headerDiv.innerHTML = `
            <div class="habit-title">
                <span>${habit.name}</span>
                <span class="tag ${tagClass}">${tagText}</span>
                <span style="font-size:0.9rem; color:#a0aec0; font-weight:normal;">(Ціль: ${habit.targetDays || 14} дн.)</span>
            </div>
            <button class="delete-btn" onclick="deleteHabit(${habit.id})">Видалити</button>
        `;
        habitCard.appendChild(headerDiv);

        const gridDiv = document.createElement('div');
        gridDiv.className = 'calendar-grid';

        const startDate = habit.startDate ? new Date(habit.startDate) : new Date();
        const daysToRender = habit.targetDays || 14; 

        // Генеруємо дні
        for (let i = 0; i < daysToRender; i++) {
            const d = new Date(startDate);
            d.setDate(d.getDate() + i);
            
            const dateString = `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}`;
            const isCompleted = habit.completedDates.includes(dateString);

            const dayBox = document.createElement('div');
            dayBox.className = 'day-box';
            
            dayBox.innerHTML = `
                <span class="day-name">День ${i + 1}</span>
                <span class="day-date">${dateString}</span>
                <div class="day-checkbox ${isCompleted ? 'completed' : ''}" 
                     onclick="toggleDay(this, ${habit.id}, '${dateString}')">
                    ${isCompleted ? '✓' : ''}
                </div>
            `;
            gridDiv.appendChild(dayBox);
        }

        habitCard.appendChild(gridDiv);
        habitsList.appendChild(habitCard);
    });
}

// Оновлення статистики
function updateStats() {
    let totalCompleted = 0;
    let totalPossible = 0;

    habits.forEach(habit => {
        totalCompleted += habit.completedDates.length;
        totalPossible += (habit.targetDays || 14); 
    });

    let percentage = 0;
    if (totalPossible > 0) {
        percentage = Math.round((totalCompleted / totalPossible) * 100);
    }

    circularProgress.style.background = `conic-gradient(#ff9800 ${percentage}%, #edf2f7 0deg)`;
    progressValue.innerText = `${percentage}%`;
    statsText.innerText = `Відмічено ${totalCompleted} з ${totalPossible} запланованих днів`;
}

// Запуск при завантаженні
renderHabits();
updateStats();