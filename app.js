/* =========================================================================
   Student OS - Main JavaScript Logic
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    // --- Dynamic Greeting & Date ---
    function updateGreeting() {
        const titleEl = document.getElementById('greeting-title');
        const dateEl = document.getElementById('current-date');
        
        const now = new Date();
        const hour = now.getHours();
        let greeting = 'Good Evening.';
        
        if (hour < 12) {
            greeting = 'Good Morning.';
        } else if (hour < 18) {
            greeting = 'Good Afternoon.';
        }

        // Animated typing effect logic
        let i = 0;
        titleEl.textContent = '';
        function typeWriter() {
            if (i < greeting.length) {
                titleEl.textContent += greeting.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            }
        }
        typeWriter();

        // Set Date
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        dateEl.textContent = now.toLocaleDateString('en-US', options);
    }

    updateGreeting();

    // --- Progress Bars Animation ---
    function animateProgressBars() {
        setTimeout(() => {
            const fills = document.querySelectorAll('.bar-fill');
            fills.forEach(fill => {
                const target = fill.getAttribute('data-target');
                fill.style.width = target;
            });
        }, 500); // Small delay to let initial animations finish
    }

    animateProgressBars();


    // --- Pomodoro Timer ---
    const timerText = document.getElementById('timer-text');
    const startBtn = document.getElementById('start-timer');
    const pauseBtn = document.getElementById('pause-timer');
    const resetBtn = document.getElementById('reset-timer');
    const circle = document.querySelector('.progress-ring__filled');

    // SVG Circle setup
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = circumference; // Start fully hidden (or empty)

    const WORK_TIME = 25 * 60; // 25 minutes
    let timeRemaining = WORK_TIME;
    let timerInterval = null;
    let isRunning = false;

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    function updateTimerDisplay() {
        timerText.textContent = formatTime(timeRemaining);
        const offset = circumference - (timeRemaining / WORK_TIME) * circumference;
        circle.style.strokeDashoffset = offset;
    }

    function startTimer() {
        if (isRunning) return;
        isRunning = true;
        timerInterval = setInterval(() => {
            if (timeRemaining > 0) {
                timeRemaining--;
                updateTimerDisplay();
            } else {
                clearInterval(timerInterval);
                isRunning = false;
                // Optional: Play sound or notification here
            }
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerInterval);
        isRunning = false;
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        timeRemaining = WORK_TIME;
        updateTimerDisplay();
    }

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    // Init timer display
    updateTimerDisplay();


    // --- Notes Widget ---
    const notesArea = document.getElementById('notes-textarea');
    const saveStatus = document.getElementById('save-status');
    const clearNotesBtn = document.getElementById('clear-notes');

    // Load notes
    if (localStorage.getItem('studentOS_notes')) {
        notesArea.value = localStorage.getItem('studentOS_notes');
    }

    let noteTimeout;
    notesArea.addEventListener('input', () => {
        saveStatus.style.opacity = '1';
        saveStatus.textContent = 'Saving...';
        
        clearTimeout(noteTimeout);
        noteTimeout = setTimeout(() => {
            localStorage.setItem('studentOS_notes', notesArea.value);
            saveStatus.textContent = 'Saved';
            setTimeout(() => {
                saveStatus.style.opacity = '0';
            }, 2000);
        }, 1000); // Auto save 1 second after typing stops
    });

    clearNotesBtn.addEventListener('click', () => {
        notesArea.value = '';
        localStorage.removeItem('studentOS_notes');
        saveStatus.style.opacity = '1';
        saveStatus.textContent = 'Cleared';
        setTimeout(() => saveStatus.style.opacity = '0', 2000);
    });


    // --- Task Manager ---
    const taskInput = document.getElementById('new-task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const taskCountEl = document.getElementById('task-count');
    const completedStat = document.getElementById('completed-stat');

    let tasks = JSON.parse(localStorage.getItem('studentOS_tasks')) || [];
    let completedFakeCount = 0; // Fake stat for the dashboard

    function saveTasks() {
        localStorage.setItem('studentOS_tasks', JSON.stringify(tasks));
        updateStats();
    }

    function updateStats() {
        taskCountEl.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
        
        // Count complete tasks for fake stat
        const completed = tasks.filter(t => t.completed).length;
        completedFakeCount = completed;
        completedStat.textContent = completedFakeCount;
    }

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item item-enter ${task.completed ? 'completed' : ''}`;
            li.dataset.index = index;
            
            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <button class="delete-btn"><i class='bx bx-x'></i></button>
            `;
            
            taskList.appendChild(li);
        });
        updateStats();
    }

    function addTask(text) {
        if (!text.trim()) return;
        tasks.push({ text: text, completed: false });
        saveTasks();
        taskInput.value = '';
        renderTasks();
    }

    addTaskBtn.addEventListener('click', () => {
        addTask(taskInput.value);
    });

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask(taskInput.value);
        }
    });

    taskList.addEventListener('click', (e) => {
        const item = e.target.closest('.task-item');
        if (!item) return;

        const index = parseInt(item.dataset.index);

        if (e.target.closest('.delete-btn')) {
            // Delete logic
            tasks.splice(index, 1);
            item.style.opacity = '0';
            setTimeout(() => {
                saveTasks();
                renderTasks();
            }, 300); // Wait for fade out animation if any
        } else if (e.target.closest('.task-checkbox')) {
            // Toggle complete
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
        }
    });

    // Initial Render
    renderTasks();

    // --- Navigation Logic ---
    const navItems = document.querySelectorAll('.nav-item');
    const navSections = document.querySelectorAll('.nav-section');

    function showSection(sectionId) {
        // 1. Hide all sections
        navSections.forEach(section => {
            section.style.display = 'none';
            
            // Re-trigger fade-in animation by toggling class on children if they have it
            const animatedChildren = section.querySelectorAll('.fade-in-up');
            animatedChildren.forEach(child => {
                child.classList.remove('fade-in-up');
                void child.offsetWidth; // Trigger reflow
                child.classList.add('fade-in-up');
            });
        });

        // 2. Remove active state from all sidebar items
        navItems.forEach(item => item.classList.remove('active'));

        // 3. Show selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.style.display = 'block';
        }

        // 4. Update active sidebar item
        const activeNav = document.querySelector(`.nav-item[href="#${sectionId}"]`);
        if (activeNav) {
            activeNav.classList.add('active');
        }
    }

    // Add click event listeners to sidebar items
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent page reload/jumping
            const sectionId = item.getAttribute('href').replace('#', '');
            showSection(sectionId);
        });
    });

});
