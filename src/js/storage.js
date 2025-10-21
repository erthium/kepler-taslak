// Local Storage management for CRNs and theme preferences

// CRN Storage management
function saveCRNsToStorage() {
    const inputs = document.querySelectorAll('.crn-input');
    const crnValues = Array.from(inputs).map(input => input.value.trim());
    localStorage.setItem('savedCRNs', JSON.stringify(crnValues));
}

function loadCRNsFromStorage() {
    try {
        const savedCRNs = localStorage.getItem('savedCRNs');
        if (savedCRNs) {
            const crnValues = JSON.parse(savedCRNs);
            const inputs = document.querySelectorAll('.crn-input');
            
            // Restore CRN values to input fields
            inputs.forEach((input, index) => {
                if (index < crnValues.length && crnValues[index]) {
                    input.value = crnValues[index];
                    // Process the input to add the course
                    handleInputChange(input);
                }
            });
        }
    } catch (error) {
        console.error('Error loading saved CRNs:', error);
    }
}

function clearSavedCRNs() {
    localStorage.removeItem('savedCRNs');
}

function clearAllCRNs() {
    // Clear all input fields
    const inputs = document.querySelectorAll('.crn-input');
    inputs.forEach(input => {
        input.value = '';
        input.className = 'crn-input';
        input.dataset.previousCrn = '';
    });
    
    // Clear all selected courses
    selectedCourses.clear();
    courseConflicts.clear();
    
    // Update displays
    updateCalendar();
    updateCoursesList();
    
    // Clear from localStorage
    clearSavedCRNs();
}

// Theme Storage management
function saveTheme(theme) {
    localStorage.setItem('selectedTheme', theme);
}

function loadSavedTheme() {
    return localStorage.getItem('selectedTheme') || 'dark-purple';
}
