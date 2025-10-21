# ITU Course Data Scraper

This utility scrapes course data from Istanbul Technical University's course registration system and generates a JSON file for use with the ITU Course Schedule Planner.

## Purpose

This is a **one-time utility** designed to gather course data from ITU's systems. It's not meant to be run regularly, but rather used to update the course database when new semester data is available.

## Requirements

- Python 3.7 or higher
- Required Python packages (see `requirements.txt`)
- Access to ITU's course data source

## Installation

1. Navigate to the scraper directory:
   ```bash
   cd utils/scraper
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

Run the scraper:
```bash
python itu_course_scraper.py
```

The script will:
1. Connect to ITU's course data source
2. Scrape course information including:
   - Course codes and names
   - CRN (Course Reference Numbers)
   - Instructor information
   - Schedule details (days and times)
3. Generate `itu_courses.csv` in the output directory
4. Convert the data to `itu_courses.json` format for the web application

## Output Format

The scraper generates course data in the following JSON format:

```json
{
  "courses": [
    {
      "crn": "12345",
      "course_code": "BIL101",
      "course_name": "Introduction to Computer Science",
      "instructors": "Dr. John Doe",
      "day": "PazartesiÇarşamba",
      "time": "09:00/10:5014:00/15:50"
    }
  ]
}
```

### Field Descriptions

- **crn**: Course Reference Number (unique identifier)
- **course_code**: Official course code (e.g., "BIL101")
- **course_name**: Full course name
- **instructors**: Instructor name(s)
- **day**: Turkish day names concatenated (Pazartesi=Monday, Salı=Tuesday, etc.)
- **time**: Time ranges in HH:MM/HH:MM format

## Configuration

The scraper can be configured by modifying variables at the top of the script:

```python
# Base URL for course data
BASE_URL = "https://example.itu.edu.tr"

# Output file names
CSV_OUTPUT = "output/itu_courses.csv"
JSON_OUTPUT = "../data/itu_courses.json"

# Request parameters
HEADERS = {
    'User-Agent': 'Mozilla/5.0 ...'
}
```

## Important Notes

### Legal and Ethical Considerations
- Ensure compliance with ITU's terms of service
- Respect rate limits and server resources
- Only scrape data for educational purposes
- Do not distribute sensitive or personal information

### Technical Considerations
- The scraper may need updates if ITU changes their website structure
- Always test with a small dataset first
- Be prepared to handle network errors and timeouts
- Validate output data before using in production

### Data Privacy
- Course information is generally public
- Do not scrape or store personal student information
- Respect privacy regulations and university policies

## Troubleshooting

### Common Issues

**Connection Errors**
```bash
ConnectionError: Failed to connect to ITU servers
```
- Check your internet connection
- Verify the base URL is correct
- ITU servers might be temporarily unavailable

**Parsing Errors**
```bash
AttributeError: 'NoneType' object has no attribute 'text'
```
- ITU might have changed their HTML structure
- Update the CSS selectors in the scraper
- Check if the page requires authentication

**Empty Results**
- Verify the course data is available for the current semester
- Check if the scraping parameters are correct
- ITU might have changed their data format

### Debug Mode

Enable debug output by setting:
```python
DEBUG = True
```

This will print detailed information about the scraping process.

## Maintenance

### When to Run
- At the beginning of each semester
- When ITU updates their course catalog
- If course data appears outdated in the main application

### Updating the Scraper
If ITU changes their website structure:

1. Inspect the new HTML structure
2. Update CSS selectors in the script
3. Test with a small sample
4. Update field mappings if needed
5. Validate output format

### Data Validation

Always validate the scraped data:
```bash
# Check JSON syntax
python -m json.tool ../data/itu_courses.json

# Count courses
jq '.courses | length' ../data/itu_courses.json

# Sample course data
jq '.courses[0]' ../data/itu_courses.json
```

## Output Files

- `output/itu_courses.csv`: Raw scraped data in CSV format
- `../../src/data/itu_courses.json`: Processed data for the web application

## Integration

The generated `itu_courses.json` file should be placed in the `src/data/` directory of the main application. The web application will automatically load this data when started.

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify your Python environment and dependencies
3. Test with a minimal example
4. Open an issue in the main repository if problems persist

---

**Note**: This scraper is a utility tool for educational purposes. Use responsibly and in compliance with all applicable terms of service and regulations.
