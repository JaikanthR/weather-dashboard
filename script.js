/* ============================================
   WEATHER DASHBOARD - MAIN JAVASCRIPT
   Modern Weather Application with Async/Await
   ============================================ */

// ============================================
// CONFIGURATION & API SETUP
// ============================================

/**
 * API Configuration Object
 * IMPORTANT: Replace 'YOUR_API_KEY' with your free OpenWeatherMap API key
 * Get your free API key at: https://openweathermap.org/api
 * 
 * API Limits (Free Tier):
 * - 60 calls per minute
 * - 1,000,000 calls per month
 */
const CONFIG = {
    API_KEY: 'YOUR_API_KEY', // Replace with your actual API key
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    UNITS: 'metric', // 'metric' for Celsius, 'imperial' for Fahrenheit
    LANGUAGE: 'en',
    FORECAST_DAYS: 5,
    CACHE_DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
};

// ============================================
// STATE MANAGEMENT
// ============================================

/**
 * Application State
 * Tracks current weather data, loading status, and request state
 */
const appState = {
    currentWeather: null,
    forecast: null,
    searchHistory: [],
    isLoading: false,
    lastRequest: null, // Tracks last API request to prevent duplicates
    lastRequestTime: 0, // Tracks time of last request
};

// ============================================
// DOM ELEMENT REFERENCES
// ============================================

/**
 * Cache DOM elements for better performance
 * Instead of querying the DOM repeatedly, we store references
 */
const DOM = {
    // Search elements
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    locationBtn: document.getElementById('locationBtn'),

    // Weather display elements
    weatherSection: document.getElementById('weatherSection'),
    weatherContent: document.getElementById('weatherContent'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    errorSection: document.getElementById('errorSection'),
    errorText: document.getElementById('errorText'),
    initialMessage: document.getElementById('initialMessage'),

    // Current weather info elements
    cityName: document.getElementById('cityName'),
    currentDate: document.getElementById('currentDate'),
    currentTime: document.getElementById('currentTime'),
    weatherIcon: document.getElementById('weatherIcon'),
    temperature: document.getElementById('temperature'),
    weatherDescription: document.getElementById('weatherDescription'),
    feelsLike: document.getElementById('feelsLike'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
    minTemp: document.getElementById('minTemp'),
    maxTemp: document.getElementById('maxTemp'),
    sunrise: document.getElementById('sunrise'),
    sunset: document.getElementById('sunset'),
    pressure: document.getElementById('pressure'),
    visibility: document.getElementById('visibility'),

    // Forecast and history elements
    forecastContainer: document.getElementById('forecastContainer'),
    historySection: document.getElementById('historySection'),
    historyContainer: document.getElementById('historyContainer'),

    // Theme toggle
    themeToggle: document.getElementById('themeToggle'),
};

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize the application
 * This function runs when the page loads
 * It sets up event listeners and loads saved data
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Weather Dashboard initialized');
    
    // Load theme preference from localStorage
    loadThemePreference();
    
    // Load search history from localStorage
    loadSearchHistory();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update current date and time
    updateDateTime();
    setInterval(updateDateTime, 1000); // Update every second
    
    // Load last searched city if available
    loadLastSearchedCity();
});

// ============================================
// EVENT LISTENERS
// ============================================

/**
 * Setup all event listeners for the application
 * Separating this makes the code more organized and maintainable
 */
function setupEventListeners() {
    // Search button click
    DOM.searchBtn.addEventListener('click', () => {
        handleSearch();
    });

    // Enter key in search input
    DOM.searchInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });

    // Current location button
    DOM.locationBtn.addEventListener('click', () => {
        getWeatherByLocation();
    });

    // Theme toggle button
    DOM.themeToggle.addEventListener('click', () => {
        toggleTheme();
    });
}

// ============================================
// SEARCH & WEATHER FETCHING
// ============================================

/**
 * Handle search input from user
 * Validates input, prevents duplicates, and fetches weather
 */
async function handleSearch() {
    const city = DOM.searchInput.value.trim();

    // Validate input
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    // Check if we're making the same request too frequently (prevent hammering the API)
    if (appState.lastRequest === city && Date.now() - appState.lastRequestTime < 1000) {
        console.log('Duplicate request prevented - same city within 1 second');
        return;
    }

    // Fetch weather data
    await fetchWeatherData(city);
}

/**
 * Fetch weather data from OpenWeatherMap API
 * Uses async/await for clean asynchronous code
 * 
 * async/await explanation:
 * - async function can use 'await' keyword
 * - await pauses execution until Promise resolves
 * - Makes async code look synchronous (more readable)
 * - Returns a Promise itself
 * 
 * @param {string} city - City name to search for
 */
async function fetchWeatherData(city) {
    try {
        // Update state
        appState.lastRequest = city;
        appState.lastRequestTime = Date.now();

        // Show loading state
        showLoading();

        // Validate API key
        if (CONFIG.API_KEY === 'YOUR_API_KEY') {
            throw new Error(
                'API key not configured. Please add your OpenWeatherMap API key to the CONFIG object in script.js'
            );
        }

        /**
         * Fetch current weather
         * await pauses here until the fetch completes
         * fetch() returns a Promise that resolves to a Response object
         */
        const weatherResponse = await fetch(
            `${CONFIG.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`
        );

        // Check if the response is successful
        if (!weatherResponse.ok) {
            if (weatherResponse.status === 404) {
                throw new Error(`City "${city}" not found. Please check the spelling and try again.`);
            } else if (weatherResponse.status === 401) {
                throw new Error('Invalid API key. Please check your configuration.');
            } else if (weatherResponse.status === 429) {
                throw new Error('API rate limit exceeded. Please wait a moment and try again.');
            } else {
                throw new Error(`Weather API error: ${weatherResponse.statusText}`);
            }
        }

        /**
         * Parse JSON response
         * JSON.parse() converts JSON string to JavaScript object
         * .json() is a method that returns a Promise that resolves to parsed JSON
         */
        const weatherData = await weatherResponse.json();

        // Fetch 5-day forecast
        const forecastResponse = await fetch(
            `${CONFIG.BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`
        );

        if (!forecastResponse.ok) {
            console.warn('Could not fetch forecast data');
        }

        const forecastData = await forecastResponse.json();

        // Store data in state
        appState.currentWeather = weatherData;
        appState.forecast = forecastData;

        // Process and display the data
        displayWeather(weatherData);
        displayForecast(forecastData);

        // Save search to history
        saveSearchHistory(city);

        // Hide error and initial message
        hideError();
        DOM.initialMessage.style.display = 'none';

        // Clear search input
        DOM.searchInput.value = '';

    } catch (error) {
        /**
         * Error handling in async/await
         * try-catch works seamlessly with async/await
         * Any error thrown in the try block is caught here
         */
        console.error('Error fetching weather:', error);
        showError(error.message);
        hideLoading();
        DOM.initialMessage.style.display = 'flex';
    }
}

/**
 * Fetch weather using Geolocation API
 * Gets user's current coordinates and fetches weather for that location
 * Uses modern Geolocation API with Promises
 */
async function getWeatherByLocation() {
    try {
        if (!navigator.geolocation) {
            throw new Error('Geolocation is not supported by your browser');
        }

        DOM.locationBtn.disabled = true;

        /**
         * Geolocation API returns coordinates via callback
         * We wrap it in a Promise for async/await compatibility
         */
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
        });

        const { latitude, longitude } = position.coords;

        // Show loading state
        showLoading();

        /**
         * Fetch weather using coordinates
         * This is more accurate than city search
         */
        const weatherResponse = await fetch(
            `${CONFIG.BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`
        );

        if (!weatherResponse.ok) {
            throw new Error('Could not fetch weather for your location');
        }

        const weatherData = await weatherResponse.json();

        // Fetch forecast
        const forecastResponse = await fetch(
            `${CONFIG.BASE_URL}/forecast?lat=${latitude}&lon=${longitude}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`
        );

        const forecastData = await forecastResponse.json();

        appState.currentWeather = weatherData;
        appState.forecast = forecastData;

        displayWeather(weatherData);
        displayForecast(forecastData);

        // Save to search history
        saveSearchHistory(weatherData.name);

        hideError();
        DOM.initialMessage.style.display = 'none';

    } catch (error) {
        console.error('Geolocation error:', error);
        showError(
            error.message || 'Unable to get your location. Please enable location services and try again.'
        );
    } finally {
        DOM.locationBtn.disabled = false;
        hideLoading();
    }
}

// ============================================
// DATA PROCESSING & TRANSFORMATION
// ============================================

/**
 * Process and display current weather information
 * Extracts relevant data from API response and updates DOM
 * 
 * JSON Structure Example:
 * {
 *   "name": "London",
 *   "main": { "temp": 15, "feels_like": 14, "humidity": 72, "temp_min": 13, "temp_max": 17, "pressure": 1013 },
 *   "weather": [{ "main": "Clouds", "description": "partly cloudy", "icon": "02d" }],
 *   "wind": { "speed": 5.2 },
 *   "sys": { "sunrise": 1590000000, "sunset": 1590050000 },
 *   "visibility": 10000
 * }
 * 
 * @param {object} data - Weather data from API
 */
function displayWeather(data) {
    // Safely extract data with default values
    // This prevents errors if properties are missing
    const {
        name = 'Unknown City',
        main = {},
        weather = [{}],
        wind = {},
        sys = {},
        visibility = 0,
    } = data;

    const {
        temp = 0,
        feels_like = 0,
        humidity = 0,
        temp_min = 0,
        temp_max = 0,
        pressure = 0,
    } = main;

    const { main: condition = 'Unknown', description = '', icon = '' } = weather[0] || {};
    const { speed: windSpeed = 0 } = wind;
    const { sunrise = 0, sunset = 0 } = sys;

    // Update DOM elements with weather data
    DOM.cityName.textContent = name;
    DOM.temperature.textContent = `${Math.round(temp)}°C`;
    DOM.weatherDescription.textContent = description || condition;
    DOM.feelsLike.textContent = `Feels like: ${Math.round(feels_like)}°C`;
    DOM.humidity.textContent = `${humidity}%`;
    DOM.windSpeed.textContent = `${windSpeed.toFixed(1)} m/s`;
    DOM.minTemp.textContent = `${Math.round(temp_min)}°C`;
    DOM.maxTemp.textContent = `${Math.round(temp_max)}°C`;
    DOM.pressure.textContent = `${pressure} hPa`;
    DOM.visibility.textContent = `${(visibility / 1000).toFixed(1)} km`;

    // Set weather icon
    // OpenWeatherMap provides icon codes that map to their CDN
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@4x.png`;
    DOM.weatherIcon.src = iconUrl;
    DOM.weatherIcon.alt = description || condition;

    // Convert Unix timestamps to readable time format
    DOM.sunrise.textContent = formatTime(sunrise);
    DOM.sunset.textContent = formatTime(sunset);

    // Show weather content and hide loading
    hideLoading();
    DOM.weatherContent.style.display = 'block';
    DOM.weatherSection.style.display = 'block';
}

/**
 * Process and display 5-day forecast
 * Processes multiple daily forecasts from API response
 * 
 * Forecast API returns 40 items (8 per day for 5 days)
 * We need to filter and group them by day
 * 
 * @param {object} data - Forecast data from API
 */
function displayForecast(data) {
    if (!data || !data.list) {
        console.warn('No forecast data available');
        return;
    }

    const { list = [] } = data;
    const dailyForecasts = new Map(); // Use Map to group by date

    /**
     * Process forecast data
     * API returns 3-hour intervals, so we need to group by day
     * We take one forecast per day (at noon if possible)
     */
    list.forEach((forecast) => {
        const date = new Date(forecast.dt * 1000);
        const dayKey = date.toDateString();

        // Store one forecast per day (prefer afternoon/noon forecasts)
        if (!dailyForecasts.has(dayKey) || date.getHours() === 12) {
            dailyForecasts.set(dayKey, forecast);
        }
    });

    // Convert Map to array and take first 5 days (excluding today)
    const forecastArray = Array.from(dailyForecasts.values())
        .filter((_, index) => index > 0) // Skip today
        .slice(0, CONFIG.FORECAST_DAYS);

    // Clear previous forecast cards
    DOM.forecastContainer.innerHTML = '';

    // Create and append forecast cards
    forecastArray.forEach((forecast) => {
        const card = createForecastCard(forecast);
        DOM.forecastContainer.appendChild(card);
    });
}

/**
 * Create a forecast card element
 * Uses DOM creation methods instead of innerHTML for security
 * 
 * @param {object} forecast - Single forecast data point
 * @returns {HTMLElement} Forecast card element
 */
function createForecastCard(forecast) {
    const { dt, main, weather } = forecast;
    const { temp_max = 0, temp_min = 0 } = main || {};
    const { icon = '', description = '' } = weather[0] || {};

    const date = new Date(dt * 1000);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    // Create card using DOM methods (safer than innerHTML)
    const card = document.createElement('div');
    card.className = 'forecast-card';

    const dateElement = document.createElement('div');
    dateElement.className = 'forecast-date';
    dateElement.textContent = dayName;

    const iconElement = document.createElement('img');
    iconElement.className = 'forecast-icon';
    iconElement.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    iconElement.alt = description;

    const tempElement = document.createElement('div');
    tempElement.className = 'forecast-temp';
    tempElement.innerHTML = `
        <span class="forecast-high">${Math.round(temp_max)}°</span>
        <span class="forecast-low">${Math.round(temp_min)}°</span>
    `;

    const descElement = document.createElement('div');
    descElement.className = 'forecast-desc';
    descElement.textContent = description || 'No data';

    // Append all elements to card
    card.appendChild(dateElement);
    card.appendChild(iconElement);
    card.appendChild(tempElement);
    card.appendChild(descElement);

    return card;
}

// ============================================
// UI STATE MANAGEMENT
// ============================================

/**
 * Show loading spinner and hide weather content
 * Provides visual feedback during API requests
 */
function showLoading() {
    appState.isLoading = true;
    DOM.loadingSpinner.style.display = 'flex';
    DOM.weatherContent.style.display = 'none';
    DOM.weatherSection.style.display = 'block';
    DOM.searchBtn.disabled = true;
    DOM.locationBtn.disabled = true;
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    appState.isLoading = false;
    DOM.loadingSpinner.style.display = 'none';
    DOM.searchBtn.disabled = false;
    DOM.locationBtn.disabled = false;
}

/**
 * Show error message to user
 * Replaces console errors with user-friendly messages
 * 
 * @param {string} message - Error message to display
 */
function showError(message) {
    DOM.errorText.textContent = message;
    DOM.errorSection.style.display = 'block';
    DOM.weatherContent.style.display = 'none';
    hideLoading();
}

/**
 * Hide error message
 */
function hideError() {
    DOM.errorSection.style.display = 'none';
}

/**
 * Update current date and time display
 * Called every second to keep time current
 */
function updateDateTime() {
    const now = new Date();

    // Format date as "Wednesday, May 30, 2026"
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    DOM.currentDate.textContent = now.toLocaleDateString('en-US', dateOptions);

    // Format time as "HH:MM:SS"
    DOM.currentTime.textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

/**
 * Convert Unix timestamp to readable time format
 * 
 * @param {number} timestamp - Unix timestamp (seconds)
 * @returns {string} Formatted time (HH:MM)
 */
function formatTime(timestamp) {
    if (!timestamp) return '--:--';
    
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// ============================================
// LOCAL STORAGE - SEARCH HISTORY
// ============================================

/**
 * LOCAL STORAGE EXPLANATION:
 * localStorage is a browser API that stores data permanently
 * Data persists even after browser closes
 * Key-value pairs must be strings (we use JSON.stringify/parse)
 * Storage limit is typically 5-10MB per domain
 */

/**
 * Save a search to history (stored in localStorage)
 * 
 * @param {string} city - City name to save
 */
function saveSearchHistory(city) {
    if (!city) return;

    // Prevent duplicates by removing if already exists
    appState.searchHistory = appState.searchHistory.filter((c) => c.toLowerCase() !== city.toLowerCase());

    // Add city to beginning of history
    appState.searchHistory.unshift(city);

    // Keep only last 10 searches
    if (appState.searchHistory.length > 10) {
        appState.searchHistory.pop();
    }

    // Save to localStorage
    // JSON.stringify converts array to JSON string for storage
    localStorage.setItem('weatherSearchHistory', JSON.stringify(appState.searchHistory));

    // Update UI
    displaySearchHistory();
}

/**
 * Load search history from localStorage
 */
function loadSearchHistory() {
    try {
        const saved = localStorage.getItem('weatherSearchHistory');
        
        if (saved) {
            // JSON.parse converts JSON string back to array
            appState.searchHistory = JSON.parse(saved);
            displaySearchHistory();
        }
    } catch (error) {
        console.warn('Error loading search history:', error);
        appState.searchHistory = [];
    }
}

/**
 * Display search history as clickable items
 */
function displaySearchHistory() {
    DOM.historyContainer.innerHTML = '';

    if (appState.searchHistory.length === 0) {
        DOM.historySection.style.display = 'none';
        return;
    }

    DOM.historySection.style.display = 'block';

    appState.searchHistory.forEach((city) => {
        const item = document.createElement('div');
        item.className = 'history-item';

        const textSpan = document.createElement('span');
        textSpan.textContent = city;
        textSpan.style.cursor = 'pointer';
        textSpan.style.flex = '1';

        // Click to search
        textSpan.addEventListener('click', async () => {
            appState.lastRequest = null; // Reset to allow same city search
            DOM.searchInput.value = city;
            await fetchWeatherData(city);
        });

        // Close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-btn';
        closeBtn.innerHTML = '&times;';
        closeBtn.title = 'Remove from history';

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromHistory(city);
        });

        item.appendChild(textSpan);
        item.appendChild(closeBtn);
        DOM.historyContainer.appendChild(item);
    });
}

/**
 * Remove city from search history
 * 
 * @param {string} city - City to remove
 */
function removeFromHistory(city) {
    appState.searchHistory = appState.searchHistory.filter((c) => c !== city);
    localStorage.setItem('weatherSearchHistory', JSON.stringify(appState.searchHistory));
    displaySearchHistory();
}

/**
 * Load and search for the last searched city on page load
 */
function loadLastSearchedCity() {
    try {
        const lastCity = localStorage.getItem('lastSearchedCity');
        
        if (lastCity) {
            // Automatically fetch weather for last searched city
            // But allow user to see initial message first
            setTimeout(() => {
                DOM.searchInput.value = lastCity;
            }, 100);
        }
    } catch (error) {
        console.warn('Error loading last searched city:', error);
    }
}

/**
 * Save the currently searched city for auto-load on next visit
 * Called whenever a successful search is made
 */
function saveLastSearchedCity(city) {
    try {
        localStorage.setItem('lastSearchedCity', city);
    } catch (error) {
        console.warn('Error saving last searched city:', error);
    }
}

// ============================================
// THEME MANAGEMENT - DARK/LIGHT MODE
// ============================================

/**
 * Toggle between dark and light mode
 * Uses CSS custom properties (variables) for theming
 */
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle('dark-mode');

    // Save preference to localStorage
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');

    // Update toggle button icon
    const icon = DOM.themeToggle.querySelector('i');
    if (isDarkMode) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        DOM.themeToggle.title = 'Switch to light mode';
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        DOM.themeToggle.title = 'Switch to dark mode';
    }
}

/**
 * Load theme preference from localStorage
 * Checks user's saved preference or system preference
 */
function loadThemePreference() {
    try {
        const savedTheme = localStorage.getItem('theme');

        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            DOM.themeToggle.querySelector('i').classList.remove('fa-moon');
            DOM.themeToggle.querySelector('i').classList.add('fa-sun');
        } else if (savedTheme === 'light') {
            document.body.classList.remove('dark-mode');
        } else {
            // Check system preference if no saved preference
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.body.classList.add('dark-mode');
                DOM.themeToggle.querySelector('i').classList.remove('fa-moon');
                DOM.themeToggle.querySelector('i').classList.add('fa-sun');
            }
        }
    } catch (error) {
        console.warn('Error loading theme preference:', error);
    }
}

/**
 * Listen for system theme changes
 * Updates app theme if user changes system preference
 */
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Only auto-apply if user hasn't set a manual preference
        const savedTheme = localStorage.getItem('theme');
        if (!savedTheme) {
            if (e.matches) {
                document.body.classList.add('dark-mode');
                DOM.themeToggle.querySelector('i').classList.remove('fa-moon');
                DOM.themeToggle.querySelector('i').classList.add('fa-sun');
            } else {
                document.body.classList.remove('dark-mode');
                DOM.themeToggle.querySelector('i').classList.add('fa-moon');
                DOM.themeToggle.querySelector('i').classList.remove('fa-sun');
            }
        }
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Deep object clone to prevent mutations
 * Useful when working with complex data structures
 * 
 * @param {object} obj - Object to clone
 * @returns {object} Cloned object
 */
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if an object has all required properties
 * Prevents errors from accessing undefined properties
 * 
 * @param {object} obj - Object to validate
 * @param {array} requiredProps - Required property names
 * @returns {boolean} True if all properties exist
 */
function hasRequiredProps(obj, requiredProps) {
    return requiredProps.every((prop) => prop in obj && obj[prop] !== null && obj[prop] !== undefined);
}

/**
 * Debounce function to prevent multiple rapid function calls
 * Useful for search inputs and resize events
 * 
 * @param {function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {function} Debounced function
 */
function debounce(func, delay) {
    let timeoutId;
    
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * Add a debounced search to prevent excessive API calls
 */
const debouncedSearch = debounce(handleSearch, 500);

// ============================================
// CONSOLE LOGGING & DEBUGGING
// ============================================

/**
 * Helper function for structured logging
 * Makes debugging easier and logs are organized
 * 
 * @param {string} category - Log category
 * @param {string} message - Log message
 * @param {any} data - Additional data to log
 */
function logDebug(category, message, data = null) {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] ${category}: ${message}`, data || '');
}

// Log app initialization
logDebug('APP', 'Weather Dashboard loaded successfully');

/**
 * Global error handler for unhandled promise rejections
 * Catches any async errors that aren't caught in try-catch
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
    showError('An unexpected error occurred. Please try again.');
});

/**
 * Global error handler for runtime errors
 */
window.addEventListener('error', (event) => {
    console.error('Runtime Error:', event.error);
    // Don't show user message for all errors - only show for critical ones
});

// ============================================
// END OF APPLICATION
// ============================================

/**
 * APPLICATION ARCHITECTURE SUMMARY:
 * 
 * 1. ASYNC/AWAIT PATTERN:
 *    - Simplifies asynchronous code compared to Promises/callbacks
 *    - Makes async code look synchronous and easier to read
 *    - Error handling with try-catch is familiar to synchronous code
 * 
 * 2. FETCH API:
 *    - Modern replacement for XMLHttpRequest
 *    - Returns Promises for easy async/await usage
 *    - Built into all modern browsers
 *    - Requires .json() to parse response body
 * 
 * 3. JSON PROCESSING:
 *    - JSON.parse() converts string to object
 *    - JSON.stringify() converts object to string
 *    - Destructuring makes accessing nested data clean
 *    - Default values prevent errors from missing properties
 * 
 * 4. ERROR HANDLING:
 *    - Try-catch blocks catch all errors in async code
 *    - Check response.ok for HTTP errors
 *    - Validate user input before API calls
 *    - Show user-friendly error messages
 * 
 * 5. DOM MANIPULATION:
 *    - Cache element references for performance
 *    - Use DOM methods (createElement) instead of innerHTML for security
 *    - Update only necessary elements to avoid reflows
 *    - Use CSS classes for styling instead of inline styles
 * 
 * 6. STATE MANAGEMENT:
 *    - Centralized appState object tracks application state
 *    - Prevents duplicate requests
 *    - Enables caching and offline functionality
 * 
 * 7. LOCAL STORAGE:
 *    - Persists data across sessions
 *    - Always wrap in try-catch for browser storage limits
 *    - Store data as JSON strings
 *    - Use meaningful keys to avoid conflicts
 * 
 * 8. RESPONSIVE DESIGN:
 *    - CSS media queries adapt to different screen sizes
 *    - Mobile-first approach ensures good experience on all devices
 * 
 * 9. ACCESSIBILITY:
 *    - Semantic HTML elements
 *    - ARIA labels for form elements
 *    - Keyboard navigation support (Enter key)
 *    - Color contrast for readability
 * 
 * 10. PERFORMANCE:
 *     - Debouncing prevents excessive function calls
 *     - Request deduplication prevents same API calls
 *     - Event delegation for dynamic elements
 *     - CSS animations instead of JavaScript for smoothness
 */
