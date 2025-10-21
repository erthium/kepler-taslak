# ITU Course Schedule Planner

A modern, responsive web application designed to help Istanbul Technical University (ITU) students plan their course schedules visually and efficiently.

## Purpose

This project was created to address the challenges ITU students face when planning their course schedules:

- **Visual Schedule Planning**: See your weekly schedule in a clear, calendar-like format
- **Conflict Detection**: Automatically detect and highlight time conflicts between courses
- **Easy Course Search**: Search for courses by code, name, or instructor
- **Persistent Storage**: Your entered CRNs are saved locally and restored when you revisit
- **Multiple Themes**: Choose from 12 different themes to match your preference

## Features

- **Interactive Calendar View**: Weekly calendar displaying courses from 8 AM to 6 PM
- **CRN Input System**: Enter up to 12 Course Reference Numbers (CRNs) 
- **Smart Conflict Resolution**: Overlapping courses are displayed side-by-side rather than on top of each other
- **Real-time Search**: Search through ITU's course database with instant results
- **Conflict Warnings**: Search results show if a course conflicts with your selected courses
- **Theme System**: 12 beautiful themes including dark, light, and specialized themes (Matrix, Sepia, etc.)
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: Automatically saves your CRNs and theme preference

## Technical Overview

This is a **pure frontend application** built with modern web technologies and follows current best practices for maintainability and performance.

### Technology Stack
- **HTML5**: Semantic structure and accessibility
- **CSS3**: Modern styling with CSS custom properties for theming
- **Vanilla JavaScript**: No frameworks - just clean, efficient JavaScript
- **Python 3.6+**: Development server using built-in modules only
- **Local Storage API**: For persisting user data
- **CSS Grid & Flexbox**: For responsive layouts

### System Architecture
- **Modular Structure**: Organized into logical modules for better maintainability
- **Zero Dependencies**: No external libraries, frameworks, or third-party packages
- **Built-in Only**: Uses only Python's standard library for the server
- **No Build Process**: Simply run the server and open in your browser
- **Static Files**: Can be hosted on any web server or opened locally

### Project Structure
```
├── public/                 # Public web files
│   └── index.html         # Main HTML file
├── src/                   # Source code
│   ├── css/              # Stylesheets
│   │   ├── styles.css    # Main styles and layout
│   │   ├── themes.css    # Theme definitions
│   │   └── responsive.css # Responsive design rules
│   ├── js/               # JavaScript modules
│   │   ├── app.js        # Main application logic
│   │   ├── calendar.js   # Calendar functionality
│   │   ├── search.js     # Search functionality
│   │   ├── storage.js    # Local storage management
│   │   └── themes.js     # Theme switching logic
│   └── data/             # Course data
│       └── itu_courses.json # ITU course database
├── server.py             # Custom development server (Python 3.6+)
├── .env                  # Environment configuration (optional)
├── utils/                # Utility scripts (one-time use)
│   └── scraper/          # Course data scraper
│       ├── README.md     # Scraper documentation
│       ├── requirements.txt # Python dependencies for scraper only
│       └── itu_course_scraper.py
├── docs/                 # Documentation
│   └── CONTRIBUTING.md   # Contribution guidelines
├── package.json          # Project metadata
├── .gitignore           # Git ignore patterns
├── LICENSE              # MIT License
└── README.md            # This file
```

## Getting Started

### Prerequisites
- **Python 3.6 or higher** (for the development server)
- A modern web browser (Chrome, Firefox, Safari, Edge)
- **No external dependencies required** - uses only Python's built-in packages

### Installation & Usage

1. **Clone or download** this repository
   ```bash
   git clone https://github.com/erthium/kepler-taslak.git
   cd kepler-taslak
   ```

2. **Start the development server** (recommended):
   ```bash
   # Using the included Python server (recommended)
   python server.py
   
   # Or using Python's built-in server
   python3 -m http.server 8000
   
   # Or using Node.js (if you have it)
   npx serve .
   
   # Or using PHP (if you have it)
   php -S localhost:8000
   ```

3. **Open your browser** and navigate to:
   - `http://localhost:9000` (if using `python server.py`)
   - `http://localhost:8000/public/` (if using other servers)

4. **Start planning** your schedule by entering CRNs

### Custom Development Server

This project includes a custom Python development server (`server.py`) that provides:
- **No Dependencies**: Uses only Python's built-in `http.server` module
- **Proper MIME Types**: Correctly serves CSS, JavaScript, and JSON files
- **Smart Routing**: Automatically serves files from the correct directories
- **CORS Support**: Enables cross-origin requests for development
- **Environment Configuration**: Configurable via `.env` file

To customize the server port, create a `.env` file:
```bash
echo "PORT=9000" > .env
```

### Alternative (Direct File Access)
You can also open `public/index.html` directly in your browser, though some features may be limited due to CORS restrictions.

## Available Themes

Choose from 12 carefully crafted themes:
- **Dark Themes**: Dark Purple (default), Dark Blue, Dark Red, Dark Green, Dark Orange
- **Light Themes**: Light Classic, Light Blue, Light Gray, Light Green
- **Special Themes**: Matrix (green-on-black), Sepia (vintage), Monochrome (black & white)

## Course Data

The application uses ITU's course database (`src/data/itu_courses.json`) which includes:
- Course codes and names
- Instructor information
- Schedule details (days and times)
- CRN (Course Reference Numbers)

## Contributing

We welcome contributions! Here's how you can help:

### How to Contribute
- **Bug Reports**: Found a bug? Please open an issue with details
- **Feature Requests**: Have an idea? Share it in the issues section
- **Code Contributions**: Submit pull requests for improvements
- **Documentation**: Help improve this README or add code comments
- **Testing**: Test on different browsers and devices

### Development Guidelines
1. **Fork** the repository
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes** with clear, commented code
4. **Test thoroughly** across different browsers
5. **Submit a pull request** with a clear description

For detailed guidelines, see [CONTRIBUTING.md](docs/CONTRIBUTING.md).

### Code Style
- Use consistent indentation (2 spaces)
- Comment complex logic
- Follow existing naming conventions
- Ensure responsive design compatibility

## License

This project is licensed under the **GNU General Public License v3.0** - see the [LICENSE](LICENSE) file for details.

### GPL 3.0 License Summary
- Commercial use permitted
- Modification permitted
- Distribution permitted
- Private use permitted
- Patent use permitted
- **Copyleft**: Derivative works must also be licensed under GPL 3.0
- **Source code disclosure required** when distributing
- No liability or warranty

## Acknowledgments

- **Istanbul Technical University** for providing the course data
- **ITU Students** who inspired this project's creation
- **Open Source Community** for tools and inspiration

## Support

If you encounter any issues or have questions:
1. Check the [Issues](../../issues) section for existing solutions
2. Create a new issue with a detailed description
3. Include browser version and steps to reproduce

---

**Developed for ITU students by ITU students**

*Simplifying course planning through innovative technology.*
