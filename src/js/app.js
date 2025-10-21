// Main application logic and coordination

// Global variables
let coursesData = null;
let selectedCourses = new Map(); // CRN -> course data
let courseConflicts = new Map(); // CRN -> array of conflicting CRNs

// Load courses data
async function loadCoursesData() {
    try {
        const response = await fetch('../src/data/itu_courses.json');
        const data = await response.json();
        coursesData = data.courses;
        console.log(`Loaded ${coursesData.length} courses`);
    } catch (error) {
        console.error('Error loading courses data:', error);
        // Fallback to try loading from root directory (for old structure compatibility)
        try {
            const response = await fetch('itu_courses.json');
            const data = await response.json();
            coursesData = data.courses;
            console.log(`Loaded ${coursesData.length} courses (fallback)`);
        } catch (fallbackError) {
            console.error('Error loading courses data (fallback):', fallbackError);
        }
    }
}

// Find course by CRN
function findCourseByCRN(crn) {
    if (!coursesData) return null;
    return coursesData.find(course => course.crn === crn);
}

// Check for conflicts with existing courses
function checkConflicts(newCourse, newCRN) {
    const conflicts = [];
    const newSchedule = parseSchedule(newCourse);
    
    for (const [existingCRN, existingCourse] of selectedCourses) {
        if (existingCRN === newCRN) continue;
        
        const existingSchedule = parseSchedule(existingCourse);
        
        // Check each time slot of new course against existing course
        for (const newSlot of newSchedule) {
            for (const existingSlot of existingSchedule) {
                if (timeSlotsOverlap(newSlot, existingSlot)) {
                    conflicts.push(existingCRN);
                    break;
                }
            }
        }
    }
    
    return conflicts;
}

// Update conflict information
function updateConflicts() {
    courseConflicts.clear();
    
    const courseList = Array.from(selectedCourses.entries());
    
    for (let i = 0; i < courseList.length; i++) {
        const [crn1, course1] = courseList[i];
        const schedule1 = parseSchedule(course1);
        
        for (let j = i + 1; j < courseList.length; j++) {
            const [crn2, course2] = courseList[j];
            const schedule2 = parseSchedule(course2);
            
            // Check if these courses conflict
            let hasConflict = false;
            for (const slot1 of schedule1) {
                for (const slot2 of schedule2) {
                    if (timeSlotsOverlap(slot1, slot2)) {
                        hasConflict = true;
                        break;
                    }
                }
                if (hasConflict) break;
            }
            
            if (hasConflict) {
                if (!courseConflicts.has(crn1)) courseConflicts.set(crn1, []);
                if (!courseConflicts.has(crn2)) courseConflicts.set(crn2, []);
                courseConflicts.get(crn1).push(crn2);
                courseConflicts.get(crn2).push(crn1);
            }
        }
    }
}

// Update courses list display
function updateCoursesList() {
    const coursesList = document.getElementById('coursesList');
    coursesList.innerHTML = '';
    
    if (selectedCourses.size === 0) {
        coursesList.innerHTML = '<div style="color: #666; text-align: center; padding: 20px;">No courses selected</div>';
        return;
    }
    
    for (const [crn, course] of selectedCourses) {
        const courseItem = document.createElement('div');
        courseItem.className = 'course-item';
        
        const hasConflict = courseConflicts.has(crn);
        if (hasConflict) {
            courseItem.classList.add('conflict');
        }
        
        const schedule = parseSchedule(course);
        const scheduleText = schedule.map(slot => 
            `${parseDayName(slot.day)} ${slot.startTime}-${slot.endTime}`
        ).join(', ');
        
        courseItem.innerHTML = `
            <div>
                <div class="course-details">
                    <span class="course-crn">${crn}</span>
                    <span class="course-code">${course.course_code}</span>
                    <span class="course-name">${course.course_name}</span>
                    <span class="course-instructor">${course.instructors}</span>
                </div>
                <div class="course-schedule">${scheduleText}</div>
                ${hasConflict ? `<div class="conflict-warning">CONFLICT WITH: ${courseConflicts.get(crn).join(', ')}</div>` : ''}
            </div>
            <button class="remove-btn" onclick="removeCourse('${crn}')">Remove</button>
        `;
        
        coursesList.appendChild(courseItem);
    }
}

// Add course
function addCourse(crn) {
    if (!crn || selectedCourses.has(crn)) return;
    
    const course = findCourseByCRN(crn);
    if (!course) {
        console.error(`Course with CRN ${crn} not found`);
        return false;
    }
    
    selectedCourses.set(crn, course);
    updateConflicts();
    updateCalendar();
    updateCoursesList();
    return true;
}

// Remove course
function removeCourse(crn) {
    selectedCourses.delete(crn);
    updateConflicts();
    updateCalendar();
    updateCoursesList();
    
    // Clear the input field
    const inputs = document.querySelectorAll('.crn-input');
    inputs.forEach(input => {
        if (input.value === crn) {
            input.value = '';
            input.className = 'crn-input';
            input.dataset.previousCrn = '';
        }
    });
    
    // Save changes to localStorage
    saveCRNsToStorage();
}

// Handle input change
function handleInputChange(input) {
    const crn = input.value.trim();
    
    // Reset input styling
    input.className = 'crn-input';
    
    if (!crn) {
        // If input is cleared, remove the course if it was previously added
        const previousCRN = input.dataset.previousCrn;
        if (previousCRN && selectedCourses.has(previousCRN)) {
            removeCourse(previousCRN);
        }
        input.dataset.previousCrn = '';
        saveCRNsToStorage(); // Save after clearing
        return;
    }
    
    // Check if course exists
    const course = findCourseByCRN(crn);
    if (!course) {
        input.classList.add('error');
        saveCRNsToStorage(); // Save even invalid CRNs to preserve user input
        return;
    }
    
    // Check if already selected
    if (selectedCourses.has(crn)) {
        input.classList.add('error');
        saveCRNsToStorage(); // Save even if duplicate
        return;
    }
    
    // Valid course
    input.classList.add('valid');
    input.dataset.previousCrn = crn;
    
    // Add course
    addCourse(crn);
    saveCRNsToStorage(); // Save after successful addition
}

// Initialize the application
async function init() {
    await loadCoursesData();
    
    // Initialize theme
    loadTheme();
    initThemeSelector();
    
    // Initialize search
    initSearch();
    
    // Add event listeners to input fields
    const inputs = document.querySelectorAll('.crn-input');
    inputs.forEach(input => {
        input.addEventListener('input', () => handleInputChange(input));
        input.addEventListener('paste', () => {
            setTimeout(() => handleInputChange(input), 10);
        });
    });
    
    // Load saved CRNs from localStorage
    loadCRNsFromStorage();
    
    updateCoursesList();
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
