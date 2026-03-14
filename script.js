// Dummy Database of Students (Mock Data)
const studentsData = [
    { id: "S001", name: "Aarav Sharma", roll: "CS201", course: "Computer Science", room: "Hall A - Ground Floor" },
    { id: "S002", name: "Priya Patel", roll: "CS202", course: "Computer Science", room: "Hall A - Ground Floor" },
    { id: "S003", name: "Rahul Verma", roll: "CS203", course: "Computer Science", room: "Hall A - Ground Floor" },
    { id: "S004", name: "Ananya Iyer", roll: "EE101", course: "Electrical Eng.", room: "Hall A - Ground Floor" },
    { id: "S005", name: "Vikram Singh", roll: "EE102", course: "Electrical Eng.", room: "Hall A - Ground Floor" },
    { id: "S006", name: "Meera Reddy", roll: "ME301", course: "Mechanical Eng.", room: "Hall A - Ground Floor" },
    { id: "S007", name: "Kabir Das", roll: "ME302", course: "Mechanical Eng.", room: "Hall A - Ground Floor" },
    { id: "S008", name: "Sneha Nair", roll: "CE401", course: "Civil Eng.", room: "Hall A - Ground Floor" },
    { id: "S009", name: "Rohan Gupta", roll: "CE402", course: "Civil Eng.", room: "Hall A - Ground Floor" },
    { id: "S010", name: "Arjun Rao", roll: "IT501", course: "Information Tech.", room: "Hall A - Ground Floor" },
    { id: "S011", name: "Kiara Desai", roll: "IT502", course: "Information Tech.", room: "Hall A - Ground Floor" },
    { id: "S012", name: "Dev Joshi", roll: "EC601", course: "Electronics", room: "Hall A - Ground Floor" }
];

// Configuration
const config = {
    rows: 6,
    cols: 8,
};

// State
let seats = [];
let selectedSeatMapId = null;

// DOM Elements
const seatingGrid = document.getElementById('seating-grid');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const tglThemeBtn = document.getElementById('theme-toggle');

const emptyState = document.getElementById('empty-state');
const studentDetails = document.getElementById('student-details');

const dName = document.getElementById('detail-name');
const dRoll = document.getElementById('detail-roll');
const dSeat = document.getElementById('detail-seat');
const dCourse = document.getElementById('detail-course');
const dRoom = document.getElementById('detail-room');

// Initialize Application
function init() {
    generateSeats();
    renderGrid();
    setupEventListeners();
    checkThemePreference();
}

/**
 * Generates the seat map layout Data Structure
 * Mixes empty seats and assigned seats randomly based on dummy data.
 */
function generateSeats() {
    let studentIndex = 0;
    const totalSeats = config.rows * config.cols;
    
    // Create random seating plan (for demo purposes)
    // We will place all students randomly in the grid.
    
    // First, initialize empty grid
    for(let r=0; r<config.rows; r++) {
        for(let c=0; c<config.cols; c++) {
            const seatId = String.fromCharCode(65 + r) + (c + 1); // e.g., A1, B4
            seats.push({
                mapId: seatId,
                row: r,
                col: c,
                student: null // empty
            });
        }
    }

    // Shuffle seats to randomly assign students
    const shuffledSeats = [...seats].sort(() => 0.5 - Math.random());
    
    // Assign students to random seats
    studentsData.forEach(student => {
        const assignedSeat = shuffledSeats.pop();
        if(assignedSeat) {
            // update original seat reference
            const originalSeat = seats.find(s => s.mapId === assignedSeat.mapId);
            originalSeat.student = student;
        }
    });
}

/**
 * Renders the seating grid to the DOM
 */
function renderGrid() {
    seatingGrid.innerHTML = '';
    
    // Apply grid column configuration dynamically based on cols
    seatingGrid.style.gridTemplateColumns = `repeat(${config.cols}, 1fr)`;

    seats.forEach((seat, index) => {
        const seatEl = document.createElement('div');
        seatEl.className = 'seat';
        seatEl.dataset.id = seat.mapId;
        
        // Add staggering animation delay
        seatEl.style.animationDelay = `${(index % config.cols) * 0.05 + Math.floor(index / config.cols) * 0.05}s`;

        let innerHTML = `<span>${seat.mapId}</span>`;

        if (seat.student) {
            seatEl.classList.add('occupied');
            seatEl.dataset.searchstr = `${seat.student.name.toLowerCase()} ${seat.student.roll.toLowerCase()}`;
            innerHTML += `<div class="seat-dot"></div>`;
        }

        seatEl.innerHTML = innerHTML;

        // Click handler
        seatEl.addEventListener('click', () => handleSeatClick(seat));

        seatingGrid.appendChild(seatEl);
    });
}

/**
 * Handles seat interaction
 */
function handleSeatClick(seat) {
    if (!seat.student) {
        showDetails(null);
        highlightSeat(null);
        return;
    }

    highlightSeat(seat.mapId);
    showDetails(seat);
}

function highlightSeat(mapId) {
    // Remove previous selection
    document.querySelectorAll('.seat').forEach(el => el.classList.remove('selected'));
    selectedSeatMapId = mapId;

    if (mapId) {
        const el = document.querySelector(`.seat[data-id="${mapId}"]`);
        if (el) {
            el.classList.add('selected');
            el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        }
    }
}

function showDetails(seat) {
    if (!seat || !seat.student) {
        emptyState.classList.remove('hidden');
        studentDetails.classList.add('hidden');
        return;
    }

    const { student } = seat;

    dName.textContent = student.name;
    dRoll.textContent = `Roll: ${student.roll}`;
    dSeat.textContent = `Seat: ${seat.mapId}`;
    dCourse.textContent = student.course;
    dRoom.textContent = student.room;

    emptyState.classList.add('hidden');
    
    // Add brief animation frame to reset CSS animation
    studentDetails.classList.add('hidden');
    requestAnimationFrame(() => {
        studentDetails.classList.remove('hidden');
    });
}

/**
 * Search functionality
 */
function handleSearch(e) {
    const query = e.target.value.trim().toLowerCase();
    
    if (query.length > 0) {
        clearSearchBtn.classList.remove('hidden');
    } else {
        clearSearchBtn.classList.add('hidden');
    }

    if (query.length < 2) {
        // Remove filters if query is too short
        document.querySelectorAll('.seat').forEach(el => {
            el.style.opacity = '1';
        });
        return;
    }

    // Find matches
    let matchFound = false;
    document.querySelectorAll('.seat').forEach(el => {
        if (!el.classList.contains('occupied')) {
            el.style.opacity = '0.3';
            return;
        }

        const searchStr = el.dataset.searchstr;
        if (searchStr.includes(query)) {
            el.style.opacity = '1';
            
            // If it's a very specific exact match or the first strong match, auto-select
            // For simplicity, we just highlight the first match
            if(!matchFound) {
                const mapId = el.dataset.id;
                const seatObj = seats.find(s => s.mapId === mapId);
                handleSeatClick(seatObj);
                matchFound = true;
            }
        } else {
            el.style.opacity = '0.3';
            el.classList.remove('selected');
        }
    });

    if(!matchFound) {
       showDetails(null);
       selectedSeatMapId = null;
    }
}

/**
 * Setup Listeners
 */
function setupEventListeners() {
    searchInput.addEventListener('input', handleSearch);
    
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
        showDetails(null);
        highlightSeat(null);
        searchInput.focus();
    });

    tglThemeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        
        // update icon
        const icon = tglThemeBtn.querySelector('i');
        if (newTheme === 'light') {
            icon.className = 'ph ph-sun';
        } else {
            icon.className = 'ph ph-moon';
        }
    });
}

function checkThemePreference() {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        document.documentElement.setAttribute('data-theme', 'light');
        tglThemeBtn.querySelector('i').className = 'ph ph-sun';
    }
    // Default is dark mode based on CSS
}

// Boot
document.addEventListener('DOMContentLoaded', init);
