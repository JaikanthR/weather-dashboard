# Technical Documentation - Async/Await & Fetch API Guide

This document explains the advanced JavaScript concepts used in the Weather Dashboard application.

## Table of Contents
1. [Async/Await Pattern](#asyncawait-pattern)
2. [Fetch API](#fetch-api)
3. [JSON Processing](#json-processing)
4. [Error Handling](#error-handling)
5. [Code Examples](#code-examples)

---

## Async/Await Pattern

### What is Async/Await?

Async/await is syntactic sugar over Promises that makes asynchronous code look synchronous and easier to understand.

### Why Use Async/Await?

**Before (Callbacks - "Callback Hell")**
```javascript
function fetchWeather(city, callback) {
    fetch(url)
        .then(response => response.json())
        .then(data => {
            fetch(forecastUrl)
                .then(res => res.json())
                .then(forecastData => {
                    callback(data, forecastData);
                })
                .catch(err => console.error(err));
        })
        .catch(err => console.error(err));
}
```

**Before (Promises - Better, but still nested)**
```javascript
function fetchWeather(city) {
    return fetch(url)
        .then(response => response.json())
        .then(data => {
            return fetch(forecastUrl)
                .then(res => res.json())
                .then(forecastData => [data, forecastData]);
        });
}

fetchWeather('London')
    .then(([weather, forecast]) => displayWeather(weather, forecast))
    .catch(err => console.error(err));
```

**After (Async/Await - Clean and readable!)**
```javascript
async function fetchWeather(city) {
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        return [data, forecastData];
    } catch (error) {
        console.error(error);
    }
}

// Much cleaner to use!
const [weather, forecast] = await fetchWeather('London');
```

### How Async/Await Works

#### 1. The `async` Keyword

```javascript
// Marks function as asynchronous
async function myFunction() {
    // Can use 'await' inside
}

// OR with arrow function
const myFunction = async () => {
    // Can use 'await' inside
};
```

**What does `async` do?**
- Automatically wraps return value in a Promise
- Allows use of `await` keyword inside the function
- Returns a Promise that resolves to the function's return value

```javascript
async function getValue() {
    return 42;
}

// This returns a Promise!
getValue(); // Promise { <pending> }

// To get the value, use await or .then()
const result = await getValue(); // 42
getValue().then(result => console.log(result)); // 42
```

#### 2. The `await` Keyword

```javascript
// await pauses execution until Promise resolves
const data = await fetch(url);

// Equivalent to:
const data = fetch(url).then(response => response); // But cleaner!
```

**Important: `await` can ONLY be used inside `async` functions**

```javascript
// ✅ Correct
async function myFunction() {
    const data = await fetch(url); // OK
}

// ❌ Wrong - SyntaxError
function myFunction() {
    const data = await fetch(url); // ERROR!
}

// ✅ Correct (in top-level modules or with .then())
await fetch(url); // Works in modern browsers with modules
```

#### 3. Execution Flow

```javascript
async function example() {
    console.log('1. Starting');
    
    // await pauses here and waits for Promise
    const response = await fetch(url); // Line 4
    console.log('2. Response received');
    
    // Once response comes back, continue to next line
    const data = await response.json();
    console.log('3. Data parsed');
    
    return data;
    console.log('4. Never reaches here'); // Unreachable
}

// Output:
// 1. Starting
// [wait for fetch...]
// 2. Response received
// [wait for json parsing...]
// 3. Data parsed
```

### Using Async/Await in Our Weather App

In `script.js`, the main function is:

```javascript
async function fetchWeatherData(city) {
    try {
        showLoading(); // Show spinner to user
        
        // ⏸️ Waits here for the fetch request to complete
        const weatherResponse = await fetch(
            `${CONFIG.BASE_URL}/weather?q=${city}&appid=${CONFIG.API_KEY}`
        );
        
        // Check if request succeeded
        if (!weatherResponse.ok) {
            throw new Error('Weather API error');
        }
        
        // ⏸️ Waits here for JSON parsing to complete
        const weatherData = await weatherResponse.json();
        
        // Both requests complete, now update UI
        displayWeather(weatherData);
        
    } catch (error) {
        // If ANYTHING went wrong in the try block
        showError(error.message);
    } finally {
        hideLoading();
    }
}
```

---

## Fetch API

### What is Fetch API?

Fetch is a modern JavaScript API for making HTTP requests to servers. It's built into all modern browsers.

### Basic Syntax

```javascript
fetch(url, options)
    .then(response => /* handle response */)
    .catch(error => /* handle error */);
```

### How Fetch Works

#### 1. Creating a Request

```javascript
// GET request (default)
fetch('https://api.example.com/weather?city=London');

// POST request
fetch('https://api.example.com/weather', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({ city: 'London' }),
});

// Request with query parameters
const url = new URL('https://api.example.com/weather');
url.searchParams.append('q', 'London');
url.searchParams.append('appid', 'API_KEY');
fetch(url);
```

#### 2. Handling the Response

```javascript
const response = await fetch(url);

// Response object has useful properties:
console.log(response.status);      // HTTP status code (200, 404, etc.)
console.log(response.statusText);  // "OK", "Not Found", etc.
console.log(response.ok);          // true if status 200-299
console.log(response.headers);     // Response headers
console.log(response.url);         // Final URL after redirects
```

#### 3. Reading Response Body

```javascript
const response = await fetch(url);

// Methods to read body (choose one):
const jsonData = await response.json();        // Parse as JSON
const textData = await response.text();        // Get as text
const blobData = await response.blob();        // Get as blob (binary)
const arrayBuffer = await response.arrayBuffer(); // Get as ArrayBuffer
```

### Common Fetch Patterns

#### Pattern 1: Simple GET Request

```javascript
async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    return data;
}
```

#### Pattern 2: With Error Handling

```javascript
async function getWeather(city) {
    try {
        const response = await fetch(url);
        
        // ⚠️ Important: fetch doesn't reject on HTTP errors!
        // We must check response.ok manually
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found');
            } else if (response.status === 401) {
                throw new Error('Invalid API key');
            } else {
                throw new Error(`HTTP Error: ${response.status}`);
            }
        }
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        console.error('Error:', error.message);
        throw error; // Re-throw to handle elsewhere
    }
}
```

#### Pattern 3: Multiple Requests (Sequential)

```javascript
async function getWeatherAndForecast(city) {
    try {
        // Sequential: Wait for first request to complete
        const response1 = await fetch(weatherUrl);
        const weather = await response1.json();
        
        // Then make second request
        const response2 = await fetch(forecastUrl);
        const forecast = await response2.json();
        
        return { weather, forecast };
        
    } catch (error) {
        console.error(error);
    }
}
```

#### Pattern 4: Multiple Requests (Parallel)

```javascript
async function getWeatherAndForecast(city) {
    try {
        // Parallel: Both requests start at same time!
        // Much faster than sequential
        const [response1, response2] = await Promise.all([
            fetch(weatherUrl),
            fetch(forecastUrl),
        ]);
        
        const weather = await response1.json();
        const forecast = await response2.json();
        
        return { weather, forecast };
        
    } catch (error) {
        console.error(error);
    }
}
```

#### Pattern 5: Timeout Handling

```javascript
async function getWeatherWithTimeout(city, timeout = 5000) {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        const response = await fetch(url, {
            signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error('API error');
        return await response.json();
        
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Request timeout - try again');
        }
        throw error;
    }
}
```

---

## JSON Processing

### Understanding JSON

JSON (JavaScript Object Notation) is a text format for exchanging data.

```json
{
    "name": "London",
    "temperature": 15,
    "condition": "Cloudy",
    "nested": {
        "humidity": 72,
        "wind": 5.2
    },
    "items": [1, 2, 3]
}
```

### Converting Between JSON and Objects

#### JSON to Object

```javascript
// Response body is JSON string
const jsonString = '{"name":"London","temp":15}';

// Parse to JavaScript object
const data = JSON.parse(jsonString);

console.log(data.name); // "London"
console.log(data.temp); // 15
```

#### Object to JSON

```javascript
const data = { name: 'London', temp: 15 };

// Convert to JSON string (for sending to server)
const jsonString = JSON.stringify(data);

console.log(jsonString); // '{"name":"London","temp":15}'
```

### Destructuring Nested Objects

```javascript
const data = {
    name: 'London',
    main: {
        temp: 15,
        humidity: 72,
    },
    weather: [
        { main: 'Clouds', description: 'cloudy' },
    ],
};

// Extract nested values cleanly
const { name, main: { temp, humidity }, weather: [{ description }] } = data;

console.log(name);        // "London"
console.log(temp);        // 15
console.log(humidity);    // 72
console.log(description); // "cloudy"
```

### Handling Missing Data

```javascript
// ❌ Dangerous - will crash if properties missing
const temp = data.main.temp; // Error if main is undefined!

// ✅ Safe - use default values
const { main = {}, weather = [] } = data;
const { temp = 0 } = main;

// ✅ Also safe - optional chaining (modern browsers)
const temp = data?.main?.temp ?? 0;
```

### Processing Arrays

```javascript
const forecast = [
    { date: '2026-05-31', temp: 20 },
    { date: '2026-06-01', temp: 22 },
    { date: '2026-06-02', temp: 19 },
];

// Map - transform each item
const temperatures = forecast.map(item => item.temp);
// [20, 22, 19]

// Filter - keep only matching items
const hot = forecast.filter(item => item.temp > 20);
// [{ date: '2026-06-01', temp: 22 }]

// Reduce - combine into single value
const total = forecast.reduce((sum, item) => sum + item.temp, 0);
// 61

// Find - get first match
const found = forecast.find(item => item.temp === 22);
// { date: '2026-06-01', temp: 22 }
```

---

## Error Handling

### Try-Catch-Finally

```javascript
async function myFunction() {
    try {
        // Code that might throw errors
        const response = await fetch(url);
        const data = await response.json();
        
        return data;
        
    } catch (error) {
        // Runs if ANY error thrown in try block
        console.error('Error caught:', error.message);
        
        // Can re-throw or return default
        throw error; // Pass error up
        // OR
        return null; // Handle silently
        
    } finally {
        // Runs regardless of error (cleanup code)
        console.log('Operation complete');
    }
}
```

### Common HTTP Errors

```javascript
const response = await fetch(url);

if (response.status === 404) {
    // Not Found
    throw new Error('Resource not found');
} else if (response.status === 401) {
    // Unauthorized
    throw new Error('Authentication required');
} else if (response.status === 403) {
    // Forbidden
    throw new Error('Access denied');
} else if (response.status === 429) {
    // Too Many Requests
    throw new Error('Rate limited - try again later');
} else if (response.status === 500) {
    // Internal Server Error
    throw new Error('Server error - try again later');
} else if (!response.ok) {
    // Any other error
    throw new Error(`HTTP Error: ${response.status}`);
}
```

### Network Errors

```javascript
async function fetchWithErrorHandling(url) {
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        return await response.json();
        
    } catch (error) {
        // Different error types
        if (error instanceof TypeError) {
            // Network error or CORS issue
            console.error('Network error:', error);
        } else if (error instanceof SyntaxError) {
            // Invalid JSON
            console.error('Invalid JSON response:', error);
        } else {
            // Other errors
            console.error('Error:', error);
        }
        
        throw error;
    }
}
```

---

## Code Examples

### Complete Weather Fetch Example

```javascript
/**
 * Fetches weather for a city with full error handling
 * Demonstrates: async/await, Fetch API, JSON processing, error handling
 */
async function fetchWeatherData(city) {
    const API_KEY = 'your_api_key';
    const BASE_URL = 'https://api.openweathermap.org/data/2.5';
    
    try {
        // Validate input
        if (!city || typeof city !== 'string') {
            throw new Error('City name must be a non-empty string');
        }
        
        // Show user feedback
        console.log(`Fetching weather for ${city}...`);
        
        // Make request with encoded city name
        const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        
        const response = await fetch(url);
        
        // Handle HTTP errors
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`City "${city}" not found`);
            } else if (response.status === 401) {
                throw new Error('Invalid API key');
            } else {
                throw new Error(`API error: ${response.statusText}`);
            }
        }
        
        // Parse response
        const data = await response.json();
        
        // Extract relevant information with defaults
        const {
            name = 'Unknown',
            main: { temp = 0, humidity = 0 } = {},
            weather: [{ description = 'Unknown' } = {}] = [],
        } = data;
        
        // Return processed data
        return {
            city: name,
            temperature: temp,
            humidity: humidity,
            description: description,
        };
        
    } catch (error) {
        // Log error for debugging
        console.error('Weather fetch failed:', error);
        
        // Return error for user display
        return {
            error: error.message,
        };
    }
}

// Usage
const weather = await fetchWeatherData('London');
console.log(weather);
// { city: 'London', temperature: 15, humidity: 72, description: 'cloudy' }
```

### Real Application Example

See the main application in `script.js` for:
- `fetchWeatherData()` - Complete weather fetching with all concepts
- `displayWeather()` - JSON processing and DOM manipulation
- `displayForecast()` - Array processing and element creation
- `getWeatherByLocation()` - Geolocation API with Fetch

---

## Summary: Key Takeaways

| Concept | Purpose | Example |
|---------|---------|---------|
| **async** | Mark function for async operations | `async function myFunc() {}` |
| **await** | Wait for Promise to resolve | `const data = await fetch(url);` |
| **try-catch** | Handle errors gracefully | `try { } catch(e) { }` |
| **Fetch** | Make HTTP requests | `await fetch(url)` |
| **JSON.parse()** | Convert JSON string to object | `JSON.parse('{"a":1}')` |
| **Destructuring** | Extract nested data cleanly | `const { name } = data` |
| **Promise.all()** | Run multiple requests in parallel | `await Promise.all([fetch1, fetch2])` |

---

## Debugging Tips

### Use Console Logging

```javascript
async function debug() {
    console.log('Starting...');
    
    const response = await fetch(url);
    console.log('Response:', response);
    
    const data = await response.json();
    console.log('Data:', data);
}
```

### Use Browser DevTools

1. Press F12 to open DevTools
2. Go to **Network** tab to see API requests
3. Click on request to see details, response, headers
4. Go to **Console** to see errors and logs
5. Use **Sources** tab to set breakpoints and step through code

### Common Mistakes to Avoid

```javascript
// ❌ Forgetting await
const data = fetch(url).json(); // data is a Promise!

// ✅ Correct
const data = await fetch(url).json();

// ❌ Not handling non-ok responses
const response = await fetch(url);
const data = await response.json(); // Will parse error response too!

// ✅ Correct
if (!response.ok) throw new Error('HTTP error');
const data = await response.json();

// ❌ Accessing undefined nested properties
const temp = data.main.temp; // Crashes if main is undefined

// ✅ Safe
const { main = {}, } = data;
const { temp = 0 } = main;
```

---

## Further Learning

- [MDN - Async Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [MDN - Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN - JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

---

**Happy learning! 🚀**
