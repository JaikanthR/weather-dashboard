# Weather Dashboard

A modern, fully responsive weather application built with vanilla HTML, CSS, and JavaScript. This production-ready application demonstrates best practices in async/await, error handling, JSON processing, and DOM manipulation.

## 🌟 Features

### Core Features
- ✅ Search weather by city name
- ✅ Display current temperature, weather condition, humidity, wind speed, and more
- ✅ Show current date and time (updates every second)
- ✅ Multiple searches without page refresh
- ✅ Weather icons and visual feedback

### Advanced Features
- ✅ **Async/Await**: Modern asynchronous JavaScript with clean error handling
- ✅ **Dark/Light Mode Toggle**: Persistent theme preference
- ✅ **Geolocation Support**: Get weather for current location
- ✅ **Search History**: Recent searches stored in localStorage with quick access
- ✅ **5-Day Forecast**: Visual forecast cards with temperature ranges
- ✅ **Auto-Load**: Remembers last searched city on page reload
- ✅ **Comprehensive Error Handling**: User-friendly error messages
- ✅ **Responsive Design**: Desktop, tablet, and mobile optimized
- ✅ **Loading States**: Visual feedback during API requests
- ✅ **Performance Optimized**: Prevents duplicate requests, uses debouncing

### Weather Information Displayed
- Current temperature and "feels like" temperature
- Weather condition with description
- Humidity percentage
- Wind speed (m/s)
- Min/Max temperatures
- Sunrise and Sunset times
- Atmospheric pressure
- Visibility distance

## 🚀 Quick Start

### 1. Get Your Free API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Click **Sign Up** and create a free account
3. Go to your [API keys page](https://openweathermap.org/api/keys)
4. Copy your API key (usually labeled as "Default")
5. It may take 5-10 minutes to activate

### 2. Configure the Application

Open `script.js` and find this line (around line 20):

```javascript
const CONFIG = {
    API_KEY: 'YOUR_API_KEY', // Replace with your actual API key
```

Replace `'YOUR_API_KEY'` with your actual OpenWeatherMap API key:

```javascript
const CONFIG = {
    API_KEY: 'abc123xyz789...', // Your real API key here
```

### 3. Run the Application

1. Open `index.html` in a web browser
2. Start searching for cities!
3. Or click the location button to get weather for your current location

## 📋 Project Structure

```
Weather/
├── index.html           # HTML structure and layout
├── style.css            # Responsive styling with dark mode
├── script.js            # Main application logic (fully commented)
└── README.md            # This file
```

## 🏗️ Architecture Overview

### HTML (`index.html`)
- Semantic structure with form inputs
- Weather display cards and forecast section
- Error messages and loading spinner
- Search history section
- Accessible elements with ARIA labels

### CSS (`style.css`)
- Modern gradient design
- CSS custom properties for theming
- Fully responsive (mobile, tablet, desktop)
- Dark mode support with CSS variables
- Smooth animations and transitions
- Print-friendly styles

### JavaScript (`script.js`)
Complete application logic with extensive comments explaining:

#### 1. **Async/Await Pattern**
```javascript
// Fetches weather data asynchronously
async function fetchWeatherData(city) {
    const response = await fetch(url);  // Wait for response
    const data = await response.json();  // Wait for JSON parsing
    displayWeather(data);                 // Update UI
}
```

#### 2. **Fetch API Integration**
- Modern alternative to XMLHttpRequest
- Returns Promises for async/await compatibility
- Includes proper error handling for HTTP status codes

#### 3. **JSON Processing**
```javascript
// Safely extract nested data with destructuring
const { name, main: { temp, humidity }, weather: [{ icon }] } = data;

// Prevents errors from undefined properties
const { temp = 0, humidity = 0 } = main || {};
```

#### 4. **Error Handling**
- Network error handling
- API error responses (404, 401, 429)
- Invalid user input validation
- User-friendly error messages
- Graceful degradation

#### 5. **DOM Manipulation**
- DOM element caching for performance
- Safe element creation (no innerHTML injection)
- Dynamic content rendering based on API responses
- Smooth transitions and animations

#### 6. **State Management**
```javascript
const appState = {
    currentWeather: null,
    forecast: null,
    searchHistory: [],
    isLoading: false,
    lastRequest: null,
};
```

#### 7. **Local Storage**
- Search history persistence
- Theme preference storage
- Auto-load last searched city
- Proper error handling for storage limits

#### 8. **Responsive Design**
- Mobile-first CSS approach
- Flexible grid layouts
- Media queries for different screen sizes
- Touch-friendly buttons

## 🔧 Configuration Options

Edit the `CONFIG` object in `script.js`:

```javascript
const CONFIG = {
    API_KEY: 'YOUR_API_KEY',           // Your OpenWeatherMap API key
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    UNITS: 'metric',                   // 'metric' for Celsius, 'imperial' for Fahrenheit
    LANGUAGE: 'en',                    // Language for descriptions
    FORECAST_DAYS: 5,                  // Number of forecast days to show
    CACHE_DURATION: 5 * 60 * 1000,    // 5 minutes - cache duration
};
```

## 📱 Responsive Breakpoints

- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: Below 768px

## 🎨 Theme Support

The application automatically:
1. Checks user's system dark mode preference
2. Saves manual theme selections to localStorage
3. Respects user's reduced motion preferences

Toggle dark/light mode using the moon/sun button in the header.

## 🌐 Browser Compatibility

Works on all modern browsers that support:
- ES6+ JavaScript (async/await, arrow functions)
- Fetch API
- LocalStorage
- CSS Grid and Flexbox

Tested on:
- Chrome/Chromium (v90+)
- Firefox (v88+)
- Safari (v14+)
- Edge (v90+)

## 🛡️ Error Handling Examples

### Invalid City Name
```
Error Message: City "Londno" not found. Please check the spelling and try again.
```

### Network Failure
```
Error Message: Unable to fetch weather data. Please check your connection and try again.
```

### API Key Issues
```
Error Message: Invalid API key. Please check your configuration.
```

### Rate Limiting
```
Error Message: API rate limit exceeded. Please wait a moment and try again.
```

## 💾 Data Storage

### localStorage Keys
- `weatherSearchHistory` - Array of recent city searches
- `lastSearchedCity` - Last city that was searched
- `theme` - User's selected theme ('dark' or 'light')

### API Limits (Free Tier)
- 60 calls per minute
- 1,000,000 calls per month
- No payment information required for free tier

## 🔍 Key JavaScript Concepts Demonstrated

### 1. Async/Await
Makes asynchronous code more readable and maintainable compared to callbacks.

### 2. Fetch API
Modern HTTP client built into browsers for making API requests.

### 3. Error Handling
Comprehensive try-catch blocks and error validation throughout the application.

### 4. JSON Processing
Safely parsing and extracting data from API responses with destructuring.

### 5. DOM Manipulation
Dynamic content updates without hardcoding data in HTML.

### 6. Event Handling
Click events, keyboard events (Enter key), geolocation callbacks.

### 7. Local Storage
Persistent data storage for user preferences and history.

### 8. Responsive Design
Mobile-first CSS with media queries and flexible layouts.

## 🚨 Troubleshooting

### "API key not configured" Error
- Add your OpenWeatherMap API key to the `CONFIG` object in `script.js`
- Make sure the key is in quotes: `'YOUR_KEY'`
- Allow 5-10 minutes for the API key to activate

### Weather data not displaying
- Check browser console for error messages (F12 → Console tab)
- Verify API key is correct
- Ensure you have internet connection
- Check OpenWeatherMap API status

### Dark mode not saving
- Ensure browser allows localStorage (not in private/incognito mode)
- Check browser storage settings aren't blocking localStorage

### Geolocation button not working
- Enable location services in browser settings
- Grant permission when browser asks
- Geolocation requires HTTPS (except localhost)

## 📚 Additional Resources

- [OpenWeatherMap API Documentation](https://openweathermap.org/api)
- [MDN - Async/Await](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Async_await)
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [MDN - Local Storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [MDN - Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)

## 💡 Best Practices Used

✅ **Semantic HTML** - Meaningful element usage  
✅ **Accessible Design** - ARIA labels and keyboard navigation  
✅ **Mobile-First** - Responsive design principles  
✅ **Error Handling** - Comprehensive error management  
✅ **Clean Code** - Well-organized, commented, modular functions  
✅ **Performance** - Debouncing, request deduplication, element caching  
✅ **Security** - No innerHTML for dynamic content, input validation  
✅ **State Management** - Centralized application state  
✅ **User Experience** - Loading states, error messages, smooth transitions  
✅ **Code Comments** - Extensive comments explaining concepts and logic  

## 🎓 Learning Outcomes

After studying this code, you'll understand:
- How to use modern async/await syntax
- How to work with REST APIs (Fetch API)
- JSON parsing and data transformation
- Comprehensive error handling strategies
- DOM manipulation with vanilla JavaScript
- Local storage for data persistence
- Responsive web design principles
- Dark mode implementation
- Geolocation API usage
- Performance optimization techniques

## 📄 License

This project is open source and available for educational and personal use.

## 🤝 Contributing

Feel free to fork, modify, and improve this project. Some ideas:
- Add more weather services (current air quality, UV index)
- Implement weather alerts
- Add multiple city comparison
- Create charts for temperature trends
- Add weather radar integration

## 📞 Support

For issues with:
- **OpenWeatherMap API**: Visit their [official support](https://openweathermap.org/)
- **Weather Data**: Check [API documentation](https://openweathermap.org/api)
- **Browser Issues**: Use browser developer tools (F12)

---

**Happy Weather Checking! 🌤️**

Last Updated: May 2026  
Version: 1.0.0
