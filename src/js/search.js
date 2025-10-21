// Search functionality for courses

// Search functionality
function searchCourses(query) {
    if (!coursesData || !query || query.length < 2) {
        return [];
    }
    
    const searchTerm = query.toLowerCase();
    const results = [];
    
    for (const course of coursesData) {
        let matches = false;
        
        // Search in course code
        if (course.course_code && course.course_code.toLowerCase().includes(searchTerm)) {
            matches = true;
        }
        
        // Search in course name
        if (course.course_name && course.course_name.toLowerCase().includes(searchTerm)) {
            matches = true;
        }
        
        // Search in instructor
        if (course.instructors && course.instructors.toLowerCase().includes(searchTerm)) {
            matches = true;
        }
        
        if (matches) {
            results.push(course);
        }
        
        // Limit results to prevent performance issues
        if (results.length >= 50) {
            break;
        }
    }
    
    return results;
}

function displaySearchResults(results) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.style.display = 'none';
        return;
    }
    
    searchResults.innerHTML = '';
    searchResults.style.display = 'block';
    
    results.forEach(course => {
        const resultItem = document.createElement('div');
        resultItem.className = 'search-result-item';
        resultItem.onclick = () => selectSearchResult(course.crn);
        
        // Get schedule information
        const schedule = parseSchedule(course);
        const scheduleText = schedule.length > 0 ? 
            schedule.map(slot => 
                `${parseDayName(slot.day)} ${slot.startTime}-${slot.endTime}`
            ).join(', ') : 'No schedule available';
        
        // Check for conflicts with selected courses
        const conflicts = checkConflicts(course, course.crn);
        const conflictInfo = conflicts.length > 0 ? 
            `<div class="search-conflict-warning">⚠️ CONFLICTS WITH: ${conflicts.join(', ')}</div>` : '';
        
        resultItem.innerHTML = `
            <div class="search-result-header">
                <span class="search-result-crn">${course.crn}</span>
                <span class="search-result-code">${course.course_code}</span>
            </div>
            <div class="search-result-name">${course.course_name}</div>
            <div class="search-result-instructor">${course.instructors}</div>
            <div class="search-result-schedule">${scheduleText}</div>
            ${conflictInfo}
        `;
        
        // Add conflict styling if there are conflicts
        if (conflicts.length > 0) {
            resultItem.classList.add('has-conflict');
        }
        
        searchResults.appendChild(resultItem);
    });
}

function selectSearchResult(crn) {
    // Find an empty input field
    const inputs = document.querySelectorAll('.crn-input');
    let emptyInput = null;
    
    for (const input of inputs) {
        if (!input.value.trim()) {
            emptyInput = input;
            break;
        }
    }
    
    if (emptyInput) {
        emptyInput.value = crn;
        handleInputChange(emptyInput);
    }
    
    // Clear search
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').style.display = 'none';
}

function initSearch() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            document.getElementById('searchResults').style.display = 'none';
            return;
        }
        
        // Debounce search to avoid too many searches
        searchTimeout = setTimeout(() => {
            const results = searchCourses(query);
            displaySearchResults(results);
        }, 300);
    });
    
    // Hide search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            document.getElementById('searchResults').style.display = 'none';
        }
    });
}
