// Calendar rendering and course positioning functionality

// Parse Turkish day names to English equivalents
function parseDayName(turkishDay) {
    const dayMap = {
        'Pazartesi': 'Monday',
        'Salı': 'Tuesday', 
        'Çarşamba': 'Wednesday',
        'Perşembe': 'Thursday',
        'Cuma': 'Friday'
    };
    return dayMap[turkishDay] || turkishDay;
}

// Parse day string (e.g., "PazartesiCuma" -> ["Pazartesi", "Cuma"])
function parseDays(dayString) {
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
    const result = [];
    
    let remaining = dayString;
    for (const day of days) {
        if (remaining.includes(day)) {
            result.push(day);
            remaining = remaining.replace(day, '');
        }
    }
    
    return result;
}

// Parse time string (e.g., "08:30/11:2912:30/14:29" -> [["08:30", "11:29"], ["12:30", "14:29"]])
function parseTimes(timeString) {
    // Split by time ranges (look for pattern HH:MM/HH:MMHH:MM/HH:MM)
    const timeRanges = [];
    let remaining = timeString;
    
    // Regex to match time ranges like "08:30/11:29"
    const timeRangeRegex = /(\d{2}:\d{2})\/(\d{2}:\d{2})/g;
    let match;
    
    while ((match = timeRangeRegex.exec(remaining)) !== null) {
        timeRanges.push([match[1], match[2]]);
    }
    
    return timeRanges;
}

// Parse course schedule and return array of {day, startTime, endTime, startHour, endHour, duration}
function parseSchedule(course) {
    if (!course.day || !course.time) {
        return [];
    }
    
    const days = parseDays(course.day);
    const times = parseTimes(course.time);
    
    const schedule = [];
    
    // Match days with times
    for (let i = 0; i < Math.max(days.length, times.length); i++) {
        const day = days[i % days.length];
        const time = times[i % times.length];
        
        if (day && time) {
            const startTime = time[0];
            const endTime = time[1];
            const startHour = parseInt(startTime.split(':')[0]);
            const endHour = parseInt(endTime.split(':')[0]);
            const duration = endHour - startHour;
            
            schedule.push({
                day,
                startTime,
                endTime,
                startHour,
                endHour,
                duration
            });
        }
    }
    
    return schedule;
}

// Check if two time slots overlap
function timeSlotsOverlap(slot1, slot2) {
    if (slot1.day !== slot2.day) return false;
    
    const start1 = slot1.startHour;
    const end1 = slot1.endHour;
    const start2 = slot2.startHour;
    const end2 = slot2.endHour;
    
    return (start1 < end2 && start2 < end1);
}

// Check for time conflicts between two time ranges
function timeRangesOverlap(start1, end1, start2, end2) {
    return start1 < end2 && start2 < end1;
}

// Find all courses that overlap with a given time slot
function findOverlappingCourses(targetDay, targetStartTime, targetEndTime) {
    const overlapping = [];
    
    for (const [crn, course] of selectedCourses) {
        const schedule = parseSchedule(course);
        
        for (const slot of schedule) {
            if (slot.day === targetDay) {
                // Convert times to minutes for comparison
                const targetStartMinutes = timeToMinutes(targetStartTime);
                const targetEndMinutes = timeToMinutes(targetEndTime);
                const slotStartMinutes = timeToMinutes(slot.startTime);
                const slotEndMinutes = timeToMinutes(slot.endTime);
                
                if (timeRangesOverlap(targetStartMinutes, targetEndMinutes, slotStartMinutes, slotEndMinutes)) {
                    overlapping.push({
                        crn,
                        course,
                        slot,
                        startMinutes: slotStartMinutes,
                        endMinutes: slotEndMinutes
                    });
                }
            }
        }
    }
    
    return overlapping;
}

// Convert time string (HH:MM) to minutes from midnight
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

// Add course to calendar
function addCourseToCalendar(course, crn) {
    const schedule = parseSchedule(course);
    
    schedule.forEach(slot => {
        const dayColumn = document.querySelector(`[data-day="${slot.day}"]`);
        if (!dayColumn) return;
        
        // Find all courses that overlap with this time slot
        const overlapping = findOverlappingCourses(slot.day, slot.startTime, slot.endTime);
        
        // Sort overlapping courses by start time, then by CRN for consistency
        overlapping.sort((a, b) => {
            if (a.startMinutes !== b.startMinutes) {
                return a.startMinutes - b.startMinutes;
            }
            return a.crn.localeCompare(b.crn);
        });
        
        // Find the position of current course in the overlapping list
        const currentIndex = overlapping.findIndex(item => item.crn === crn);
        const totalOverlapping = overlapping.length;
        
        const courseBlock = document.createElement('div');
        courseBlock.className = 'course-block';
        courseBlock.dataset.crn = crn;
        courseBlock.dataset.startHour = slot.startHour;
        courseBlock.dataset.endHour = slot.endHour;
        
        // Check for conflicts
        const isConflicted = courseConflicts.has(crn);
        if (isConflicted) {
            courseBlock.classList.add('conflict');
        }
        
        // Position the block
        const headerHeight = 47; // day header height
        
        // Calculate precise time offset including minutes
        const startTimeParts = slot.startTime.split(':');
        const startHour = parseInt(startTimeParts[0]);
        const startMinute = parseInt(startTimeParts[1]);
        const endTimeParts = slot.endTime.split(':');
        const endHour = parseInt(endTimeParts[0]);
        const endMinute = parseInt(endTimeParts[1]);
        
        // Convert start time to minutes from 8:00 AM
        const startMinutesFromEight = (startHour - 8) * 60 + startMinute;
        const endMinutesFromEight = (endHour - 8) * 60 + endMinute;
        const durationMinutes = endMinutesFromEight - startMinutesFromEight;
        
        const topOffset = headerHeight + startMinutesFromEight; // 1px per minute
        const height = durationMinutes; // height in pixels = duration in minutes
        
        courseBlock.style.top = `${topOffset}px`;
        courseBlock.style.height = `${height}px`;
        
        // Handle overlapping courses positioning
        if (totalOverlapping > 1) {
            const courseWidth = 100 / totalOverlapping; // Divide width equally
            const leftOffset = currentIndex * courseWidth;
            
            courseBlock.style.left = `${leftOffset}%`;
            courseBlock.style.width = `${courseWidth}%`;
            courseBlock.classList.add('overlapping');
            
            // Adjust padding and font size for smaller blocks
            if (totalOverlapping > 2) {
                courseBlock.classList.add('compact');
            }
        } else {
            // Default positioning for non-overlapping courses
            courseBlock.style.left = '3px';
            courseBlock.style.right = '3px';
            courseBlock.style.width = 'calc(100% - 6px)';
        }
        
        // Add course information
        courseBlock.innerHTML = `
            <div class="crn">${crn}</div>
            <div class="course-name">${course.course_code}</div>
            <div class="course-name">${course.course_name}</div>
            <div class="instructor">${course.instructors}</div>
        `;
        
        dayColumn.appendChild(courseBlock);
    });
}

// Remove course from calendar
function removeCourseFromCalendar(crn) {
    const courseBlocks = document.querySelectorAll(`[data-crn="${crn}"]`);
    courseBlocks.forEach(block => {
        block.remove();
    });
}

// Update calendar display
function updateCalendar() {
    // Clear all course blocks
    document.querySelectorAll('.course-block').forEach(block => block.remove());
    
    // Add all selected courses
    for (const [crn, course] of selectedCourses) {
        addCourseToCalendar(course, crn);
    }
}
