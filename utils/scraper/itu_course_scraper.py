"""
ITU Course Scraper
Scrapes course information from ITU OBS system for all program types.
"""

import asyncio
import aiohttp
import json
import time
from bs4 import BeautifulSoup
from typing import List, Dict, Optional
import logging

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class ITUCourseScraper:
    def __init__(self):
        # Headers for requests
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
        # Program types mapping
        self.program_types = {
            'OL': 'Associate',
            'LS': 'Undergraduate', 
            'LU': 'Graduate',
            'LUI': 'Graduate Level Evening Education'
        }
        
        self.base_url = 'https://obs.itu.edu.tr/public/DersProgram'
        
    async def get_course_codes(self, session: aiohttp.ClientSession, program_type: str) -> List[Dict]:
        """Get course codes for a specific program type."""
        url = f"{self.base_url}/SearchBransKoduByProgramSeviye"
        params = {'programSeviyeTipiAnahtari': program_type}
        
        try:
            async with session.get(url, params=params) as response:
                response.raise_for_status()
                course_codes = await response.json()
                logger.info(f"Found {len(course_codes)} course codes for {program_type}")
                return course_codes
        except Exception as e:
            logger.error(f"Error fetching course codes for {program_type}: {e}")
            return []
    
    def parse_course_row(self, row) -> Optional[Dict]:
        """Parse a single course row from the HTML table."""
        try:
            cells = row.find_all('td')
            if len(cells) < 15:
                return None
                
            # Extract course code and number from the link
            course_link = cells[1].find('a')
            course_code_full = course_link.text.strip() if course_link else cells[1].text.strip()
            
            # Extract instructor names and clean them
            instructor_cell = cells[4]
            instructors = []
            if instructor_cell:
                # Handle both plain text and <br> separated instructors
                instructor_text = instructor_cell.get_text(separator='|', strip=True)
                instructors = [name.strip() for name in instructor_text.split('|') if name.strip()]
            
            # Extract program eligibility
            program_cell = cells[12].find('a')
            eligible_programs = program_cell.text.strip() if program_cell else cells[12].text.strip()
            
            course_data = {
                'crn': cells[0].text.strip(),
                'course_code': course_code_full,
                'course_name': cells[2].text.strip(),
                'teaching_method': cells[3].text.strip(),
                'instructors': ', '.join(instructors),
                'building': cells[5].text.strip(),
                'day': cells[6].text.strip(),
                'time': cells[7].text.strip(),
                'classroom': cells[8].text.strip(),
                'capacity': cells[9].text.strip(),
                'enrolled': cells[10].text.strip(),
                'reservation': cells[11].text.strip(),
                'eligible_programs': eligible_programs,
                'prerequisites': cells[13].text.strip(),
                'credit_requirements': cells[14].text.strip()
            }
            
            return course_data
            
        except Exception as e:
            logger.error(f"Error parsing course row: {e}")
            return None
    
    async def get_courses_for_code(self, session: aiohttp.ClientSession, program_type: str, course_code_id: int, course_code: str) -> List[Dict]:
        """Get all courses for a specific course code."""
        url = f"{self.base_url}/DersProgramSearch"
        params = {
            'programSeviyeTipiAnahtari': program_type,
            'dersBransKoduId': course_code_id
        }
        
        try:
            async with session.get(url, params=params) as response:
                response.raise_for_status()
                html_content = await response.text()
            
            soup = BeautifulSoup(html_content, 'html.parser')
            table = soup.find('table', {'id': 'dersProgramContainer'})
            
            if not table:
                logger.warning(f"No course table found for {course_code} ({course_code_id})")
                return []
            
            tbody = table.find('tbody')
            if not tbody:
                logger.warning(f"No course data found for {course_code} ({course_code_id})")
                return []
            
            courses = []
            rows = tbody.find_all('tr')
            
            for row in rows:
                course_data = self.parse_course_row(row)
                if course_data:
                    course_data['program_type'] = program_type
                    course_data['program_type_name'] = self.program_types[program_type]
                    course_data['course_code_prefix'] = course_code
                    courses.append(course_data)
            
            logger.info(f"Found {len(courses)} courses for {course_code}")
            return courses
            
        except Exception as e:
            logger.error(f"Error fetching courses for {course_code} ({course_code_id}): {e}")
            return []
    
    async def scrape_program_type(self, session: aiohttp.ClientSession, program_type: str, program_name: str) -> List[Dict]:
        """Scrape all courses for a specific program type."""
        logger.info(f"Starting scrape for {program_name} ({program_type})")
        
        # Get course codes for this program type
        course_codes = await self.get_course_codes(session, program_type)
        
        if not course_codes:
            logger.warning(f"No course codes found for {program_type}")
            return []
        
        # Create tasks for concurrent course fetching
        tasks = []
        for course_code_info in course_codes:
            course_code_id = course_code_info['bransKoduId']
            course_code = course_code_info['dersBransKodu']
            
            task = self.get_courses_for_code(session, program_type, course_code_id, course_code)
            tasks.append(task)
        
        # Execute all tasks concurrently with some limitation to avoid overwhelming the server
        semaphore = asyncio.Semaphore(10)  # Limit to 10 concurrent requests
        
        async def limited_task(task):
            async with semaphore:
                return await task
        
        limited_tasks = [limited_task(task) for task in tasks]
        results = await asyncio.gather(*limited_tasks, return_exceptions=True)
        
        # Collect all courses from successful results
        all_courses = []
        for result in results:
            if isinstance(result, list):
                all_courses.extend(result)
            elif isinstance(result, Exception):
                logger.error(f"Task failed with error: {result}")
        
        logger.info(f"Completed scrape for {program_name} ({program_type}): {len(all_courses)} courses")
        return all_courses
    
    async def scrape_all_courses(self) -> List[Dict]:
        """Scrape all courses for all program types."""
        connector = aiohttp.TCPConnector(limit=50, limit_per_host=20)
        timeout = aiohttp.ClientTimeout(total=30, connect=10)
        
        async with aiohttp.ClientSession(
            headers=self.headers,
            connector=connector,
            timeout=timeout
        ) as session:
            # Create tasks for each program type
            program_tasks = []
            for program_type, program_name in self.program_types.items():
                task = self.scrape_program_type(session, program_type, program_name)
                program_tasks.append(task)
            
            # Execute all program type tasks concurrently
            results = await asyncio.gather(*program_tasks, return_exceptions=True)
            
            # Collect all courses from successful results
            all_courses = []
            for result in results:
                if isinstance(result, list):
                    all_courses.extend(result)
                elif isinstance(result, Exception):
                    logger.error(f"Program type scraping failed with error: {result}")
        
        logger.info(f"Scraping completed. Total courses found: {len(all_courses)}")
        return all_courses
    
    def save_to_json(self, courses: List[Dict], filename: str = 'itu_courses.json'):
        """Save courses to JSON file."""
        if not courses:
            logger.warning("No courses to save")
            return
        
        data = {
            'metadata': {
                'total_courses': len(courses),
                'scraped_date': time.strftime('%Y-%m-%d %H:%M:%S'),
                'program_types': self.program_types
            },
            'courses': courses
        }
        
        with open(filename, 'w', encoding='utf-8') as jsonfile:
            json.dump(data, jsonfile, ensure_ascii=False, indent=2)
        
        logger.info(f"Saved {len(courses)} courses to {filename}")

async def main():
    """Main function to run the scraper."""
    scraper = ITUCourseScraper()
    
    logger.info("Starting ITU Course Scraper...")
    start_time = time.time()
    
    # Scrape all courses
    all_courses = await scraper.scrape_all_courses()
    
    end_time = time.time()
    elapsed_time = end_time - start_time
    
    # Save to JSON
    scraper.save_to_json(all_courses)
    
    # Print summary
    print("\n=== SCRAPING SUMMARY ===")
    print(f"Total courses scraped: {len(all_courses)}")
    print(f"Scraping time: {elapsed_time:.2f} seconds")
    
    for program_type, program_name in scraper.program_types.items():
        count = len([c for c in all_courses if c['program_type'] == program_type])
        print(f"{program_name} ({program_type}): {count} courses")
    
    print(f"\nData saved to: itu_courses.json")

if __name__ == "__main__":
    asyncio.run(main())
