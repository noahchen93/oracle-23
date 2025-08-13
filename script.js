// Configuration
const OPENWEATHER_API_KEY = 'af644f4ab7fe98c4f2d7ab0e97cbcc59';
const OMDB_API_KEY = '2da63fca';

// Global state
let currentWeatherData = null;
let currentMovieData = null;
let globalCities = [
    'Tokyo', 'New York', 'London', 'Paris', 'Beijing', 'Mumbai', 
    'Cairo', 'Sydney', 'Rio de Janeiro', 'Moscow', 'Los Angeles', 
    'Dubai', 'Singapore', 'Toronto', 'Berlin', 'Mexico City',
    'Bangkok', 'Istanbul', 'Stockholm', 'Amsterdam', 'Seoul', 
    'Cape Town', 'Vienna', 'Barcelona', 'Hong Kong'
];

// DOM Elements
const searchBtn = document.getElementById('search-btn');
const locationInput = document.getElementById('location-input');
const popularCityBtns = document.querySelectorAll('.popular-city');
const refreshBtn = document.getElementById('refresh-btn');
const currentWeatherSection = document.getElementById('current-weather');
const movieRecommendationSection = document.getElementById('movie-recommendation');
const initialStateSection = document.getElementById('initial-state');
const loadingSection = document.getElementById('loading');
const tickerContainer = document.querySelector('.ticker-content');
const backgroundAnimationContainer = document.getElementById('background-animation');
const selectedLocationDiv = document.getElementById('selected-location');

// Check if we're in Chinese language mode
const isChineseLanguage = window.isChineseLanguage || false;

// Weather to emotional state mapping based on I Ching (Yi Jing) principles
const weatherToState = {
    // Clear sky (Qian - The Creative, Heaven)
    clear: {
        emotion: isChineseLanguage ? '精力充沛和富有灵感' : 'energetic and inspired',
        color: { from: '#F9CF59', to: '#F99D33' },
        movieTypes: ['adventure', 'epic', 'inspirational'],
        reasoning: isChineseLanguage ? 
            '晴朗的天空代表着易经中的乾卦，象征着创造力和力量。在如此明亮和充满活力的天气下，一部冒险或史诗电影将与您开阔的精神产生共鸣。' : 
            'The clear sky represents the Qian (乾) trigram in I Ching, symbolizing creativity and strength. Under such bright and energetic weather, an adventure or epic movie will resonate with your expansive spirit.',
        background: 'sunny'
    },
    
    // Clouds (Gen - The Still, Mountain)
    clouds: {
        emotion: isChineseLanguage ? '沉思和深思' : 'contemplative and thoughtful',
        color: { from: '#B0BEC5', to: '#546E7A' },
        movieTypes: ['drama', 'philosophical', 'mystery'],
        reasoning: isChineseLanguage ? 
            '多云的天空代表着易经中的艮卦，象征着静止和沉思。这种天气邀请您进行内省，非常适合一部发人深省的戏剧或哲学电影。' : 
            'The cloudy sky represents the Gen (艮) trigram in I Ching, symbolizing stillness and contemplation. This weather invites introspection, making it perfect for a thought-provoking drama or philosophical film.',
        background: 'cloudy'
    },
    
    // Rain (Kan - The Abysmal, Water)
    rain: {
        emotion: isChineseLanguage ? '内省和情感丰富' : 'introspective and emotional',
        color: { from: '#4FC3F7', to: '#1E3A8A' },
        movieTypes: ['romance', 'drama', 'fantasy'],
        reasoning: isChineseLanguage ? 
            '雨水代表着易经中的坎卦，象征着深度和流动。这种天气将您与情感深处联系起来，非常适合探索人际关系和情感的故事。' : 
            'The rain represents the Kan (坎) trigram in I Ching, symbolizing depth and flow. This weather connects you with your emotional depths, making it ideal for stories that explore human relationships and feelings.',
        background: 'rainy'
    },
    
    // Thunderstorm (Zhen - The Arousing, Thunder)
    thunderstorm: {
        emotion: isChineseLanguage ? '兴奋和戏剧性' : 'excited and dramatic',
        color: { from: '#673AB7', to: '#311B92' },
        movieTypes: ['thriller', 'action', 'sci-fi'],
        reasoning: isChineseLanguage ? 
            '雷暴代表着易经中的震卦，象征着觉醒和行动。这种电闪雷鸣的天气为高能量、悬疑的故事创造了完美的氛围，让您坐立不安。' : 
            'The thunderstorm represents the Zhen (震) trigram in I Ching, symbolizing awakening and action. This electrifying weather creates the perfect atmosphere for high-energy, suspenseful stories that keep you on the edge of your seat.',
        background: 'thunder'
    },
    
    // Snow (Kun - The Receptive, Earth)
    snow: {
        emotion: isChineseLanguage ? '平静和反思' : 'calm and reflective',
        color: { from: '#ECEFF1', to: '#B0BEC5' },
        movieTypes: ['fantasy', 'family', 'heartwarming'],
        reasoning: isChineseLanguage ? 
            '雪代表着易经中的坤卦，象征着接受和滋养。这种宁静的天气创造了一种舒适的氛围，非常适合带来慰藉和欢乐的温馨故事。' : 
            'The snow represents the Kun (坤) trigram in I Ching, symbolizing receptivity and nurturing. This tranquil weather creates a cozy atmosphere, perfect for heartwarming stories that bring comfort and joy.',
        background: 'snowy'
    },
    
    // Mist/Fog (Xun - The Gentle, Wind)
    mist: {
        emotion: isChineseLanguage ? '神秘和梦幻' : 'mysterious and dreamy',
        color: { from: '#CFD8DC', to: '#90A4AE' },
        movieTypes: ['mystery', 'noir', 'psychological'],
        reasoning: isChineseLanguage ? 
            '薄雾代表着易经中的巽卦，象征着渗透和微妙。这种氛围营造了一种神秘感，非常适合具有隐藏深度和心理元素的故事。' : 
            'The mist represents the Xun (巽) trigram in I Ching, symbolizing penetration and subtlety. This atmospheric weather creates an air of mystery, ideal for stories with hidden depths and psychological elements.',
        background: 'foggy'
    },
    
    // Hot (Li - The Clinging, Fire)
    hot: {
        emotion: isChineseLanguage ? '热情和精力充沛' : 'passionate and energetic',
        color: { from: '#FF9800', to: '#F44336' },
        movieTypes: ['action', 'romance', 'comedy'],
        reasoning: isChineseLanguage ? 
            '炎热代表着易经中的离卦，象征着光明和依附。这种充满激情的天气激发出能量和情感，非常适合具有强烈联系或刺激动作的故事。' : 
            'The heat represents the Li (離) trigram in I Ching, symbolizing brightness and attachment. This passionate weather ignites energy and emotion, perfect for stories with intense connections or exciting action.',
        background: 'hot'
    },
    
    // Wind (Xun - The Gentle, Wind)
    windy: {
        emotion: isChineseLanguage ? '自由奔放和冒险' : 'free-spirited and adventurous',
        color: { from: '#80CBC4', to: '#00695C' },
        movieTypes: ['adventure', 'travel', 'fantasy'],
        reasoning: isChineseLanguage ? 
            '风代表着易经中的巽卦，象征着灵活性和温和的渗透。这种动态的天气激发了旅程和发现的感觉，非常适合冒险和探索的故事。' : 
            'The wind represents the Xun (巽) trigram in I Ching, symbolizing flexibility and gentle penetration. This dynamic weather inspires a sense of journey and discovery, ideal for stories of adventure and exploration.',
        background: 'windy'
    },
    
    // Default (Dui - The Joyous, Lake)
    default: {
        emotion: isChineseLanguage ? '平衡和和谐' : 'balanced and harmonious',
        color: { from: '#81D4FA', to: '#4527A0' },
        movieTypes: ['comedy', 'feel-good', 'documentary'],
        reasoning: isChineseLanguage ? 
            '当前天气代表着易经中的兑卦，象征着喜悦和满足。这种宜人的氛围非常适合带来愉悦和满足感的轻松故事。' : 
            'The current weather represents the Dui (兌) trigram in I Ching, symbolizing joy and satisfaction. This pleasant atmosphere is perfect for light-hearted stories that bring delight and contentment.',
        background: 'default'
    }
};

// Chinese translations for UI elements
const translations = {
    weatherStats: {
        feelsLike: {
            en: 'Feels like:',
            zh: '体感温度：'
        },
        humidity: {
            en: 'Humidity:',
            zh: '湿度：'
        },
        wind: {
            en: 'Wind:',
            zh: '风速：'
        },
        pressure: {
            en: 'Pressure:',
            zh: '气压：'
        },
        visibility: {
            en: 'Visibility:',
            zh: '能见度：'
        },
        sunriseSunset: {
            en: '',
            zh: '日出日落：'
        }
    },
    movieDetails: {
        director: {
            en: 'Director:',
            zh: '导演：'
        },
        starring: {
            en: 'Starring:',
            zh: '主演：'
        },
        weatherOracleSays: {
            en: 'Weather Oracle Says:',
            zh: '天气占卜师说：'
        },
        basedOnWeather: {
            en: 'Based on the current weather in',
            zh: '基于当前'
        },
        youreFeeling: {
            en: 'you\'re feeling',
            zh: '的天气，您感觉'
        }
    },
    errors: {
        locationNotFound: {
            en: 'Location not found. Please check the spelling and try again.',
            zh: '未找到位置。请检查拼写并重试。'
        },
        fetchError: {
            en: 'Error fetching weather data. Please try again later.',
            zh: '获取天气数据时出错。请稍后再试。'
        },
        movieError: {
            en: 'Failed to get movie recommendation. Please try again.',
            zh: '无法获取电影推荐。请重试。'
        }
    },
    mapLabels: {
        selectedLocation: {
            en: 'Selected location:',
            zh: '已选择位置：'
        },
        latitude: {
            en: 'Latitude',
            zh: '纬度'
        },
        longitude: {
            en: 'Longitude',
            zh: '经度'
        },
        useThisLocation: {
            en: 'Use this location',
            zh: '使用此位置'
        }
    },
    ticker: {
        says: {
            en: 'says I\'m feeling',
            zh: '的天气让我感觉'
        }
    }
};

// Get translation based on current language
function getTranslation(category, key) {
    return translations[category][key][isChineseLanguage ? 'zh' : 'en'];
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Setup event listeners
    setupEventListeners();
    
    // Initialize global weather ticker
    initializeWeatherTicker();
}

function setupEventListeners() {
    // Search button click event
    searchBtn.addEventListener('click', () => {
        const location = locationInput.value.trim();
        if (location) {
            getWeatherAndRecommendMovie(location);
        }
    });
    
    // Enter key in location input
    locationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const location = locationInput.value.trim();
            if (location) {
                getWeatherAndRecommendMovie(location);
            }
        }
    });
    
    // Popular city buttons
    popularCityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.dataset.city;
            locationInput.value = city;
            getWeatherAndRecommendMovie(city);
        });
    });
    
    // Refresh button
    refreshBtn.addEventListener('click', () => {
        if (locationInput.value.trim()) {
            getWeatherAndRecommendMovie(locationInput.value.trim());
        }
    });
}

async function initializeWeatherTicker() {
    // Shuffle global cities array
    const shuffledCities = [...globalCities].sort(() => Math.random() - 0.5);
    
    // Get weather for first 10 cities
    const tickerCities = shuffledCities.slice(0, 10);
    let tickerHTML = '';
    
    for (const city of tickerCities) {
        try {
            const weatherData = await fetchWeatherData(city);
            if (weatherData) {
                const temp = Math.round(weatherData.main.temp);
                const description = weatherData.weather[0].description;
                const category = getWeatherCategory(weatherData);
                const emotion = weatherToState[category]?.emotion || weatherToState.default.emotion;
                
                tickerHTML += `<div class="mr-12">🌐 ${city}${isChineseLanguage ? '的' : '\'s'} ${description} ${getTranslation('ticker', 'says')} ${emotion} | </div>`;
            }
        } catch (error) {
            console.error(`Error getting weather for ${city}:`, error);
        }
    }
    
    tickerContainer.innerHTML = tickerHTML + tickerHTML; // Duplicate for seamless looping
}

function getWeatherByCoordinates(lat, lng) {
    const location = `${lat},${lng}`;
    selectedLocationDiv.innerHTML = `${getTranslation('mapLabels', 'selectedLocation')} ${getTranslation('mapLabels', 'latitude')} ${lat.toFixed(4)}, ${getTranslation('mapLabels', 'longitude')} ${lng.toFixed(4)}`;
    getWeatherAndRecommendMovie(location, true);
}

async function getWeatherAndRecommendMovie(location, isCoordinates = false) {
    try {
        // Show loading and hide other sections
        showLoading(true);
        
        // Fetch weather data
        const weatherData = await fetchWeatherData(location, isCoordinates);
        
        if (!weatherData) {
            throw new Error(getTranslation('errors', 'fetchError'));
        }
        
        // Save current weather data globally
        currentWeatherData = weatherData;
        
        // Update UI with weather data
        updateWeatherUI(weatherData);
        
        // Apply weather-based theme
        applyWeatherTheme(weatherData);
        
        // Get movie recommendation based on weather
        const movieData = await getMovieRecommendation(weatherData);
        
        // Update UI with movie data
        updateMovieUI(movieData, weatherData);
        
        // Hide loading
        showLoading(false);
    } catch (error) {
        console.error('Error:', error);
        showLoading(false);
        showError(error.message);
    }
}

async function fetchWeatherData(location, isCoordinates = false) {
    let url;
    
    if (isCoordinates) {
        // Split latitude and longitude
        const [lat, lon] = location.split(',');
        url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    } else {
        url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(getTranslation('errors', 'locationNotFound'));
        }
        throw new Error(getTranslation('errors', 'fetchError'));
    }
    
    return await response.json();
}

function updateWeatherUI(weatherData) {
    const weatherContent = currentWeatherSection.querySelector('.weather-content');
    
    // Get weather description and icon code
    const weatherDescription = weatherData.weather[0].description;
    const temperature = Math.round(weatherData.main.temp);
    const feelsLike = Math.round(weatherData.main.feels_like);
    const humidity = weatherData.main.humidity;
    const windSpeed = Math.round(weatherData.wind.speed * 3.6); // m/s to km/h
    const pressure = weatherData.main.pressure;
    const visibility = weatherData.visibility / 1000; // m to km
    
    // Create HTML content
    let html = `
        <div class="weather-location">${weatherData.name}, ${weatherData.sys.country}</div>
        <div class="weather-temp">${temperature}°C</div>
        <div class="weather-description">${weatherDescription}</div>
        
        <div class="grid grid-cols-2 gap-x-4 gap-y-3">
            <div class="weather-stat">
                <i data-lucide="thermometer" class="weather-stat-icon"></i>
                <span>${getTranslation('weatherStats', 'feelsLike')} ${feelsLike}°C</span>
            </div>
            <div class="weather-stat">
                <i data-lucide="droplets" class="weather-stat-icon"></i>
                <span>${getTranslation('weatherStats', 'humidity')} ${humidity}%</span>
            </div>
            <div class="weather-stat">
                <i data-lucide="wind" class="weather-stat-icon"></i>
                <span>${getTranslation('weatherStats', 'wind')} ${windSpeed} km/h</span>
            </div>
            <div class="weather-stat">
                <i data-lucide="gauge" class="weather-stat-icon"></i>
                <span>${getTranslation('weatherStats', 'pressure')} ${pressure} hPa</span>
            </div>
            <div class="weather-stat">
                <i data-lucide="eye" class="weather-stat-icon"></i>
                <span>${getTranslation('weatherStats', 'visibility')} ${visibility.toFixed(1)} km</span>
            </div>
            <div class="weather-stat">
                <i data-lucide="sun" class="weather-stat-icon"></i>
                <span>
                    ${getTranslation('weatherStats', 'sunriseSunset')}
                    ${new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    ${new Date(weatherData.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        </div>
    `;
    
    weatherContent.innerHTML = html;
    currentWeatherSection.classList.remove('hidden');
    lucide.createIcons();
}

function getWeatherCategory(weatherData) {
    const weatherId = weatherData.weather[0].id;
    const temp = weatherData.main.temp;
    const windSpeed = weatherData.wind.speed;
    
    // Thunderstorm
    if (weatherId >= 200 && weatherId < 300) {
        return 'thunderstorm';
    }
    
    // Rain and Drizzle
    if ((weatherId >= 300 && weatherId < 400) || (weatherId >= 500 && weatherId < 600)) {
        return 'rain';
    }
    
    // Snow
    if (weatherId >= 600 && weatherId < 700) {
        return 'snow';
    }
    
    // Mist, Fog, etc.
    if (weatherId >= 700 && weatherId < 800) {
        return 'mist';
    }
    
    // Clear sky
    if (weatherId === 800) {
        // If it's hot
        if (temp > 30) {
            return 'hot';
        }
        return 'clear';
    }
    
    // Clouds
    if (weatherId > 800) {
        return 'clouds';
    }
    
    // High wind regardless of other conditions
    if (windSpeed > 10) { // >10 m/s is pretty windy
        return 'windy';
    }
    
    // Default
    return 'default';
}

function applyWeatherTheme(weatherData) {
    const category = getWeatherCategory(weatherData);
    const weatherState = weatherToState[category] || weatherToState.default;
    
    // Set body background gradient with smooth transition
    document.body.style.background = `linear-gradient(to bottom right, ${weatherState.color.from}, ${weatherState.color.to})`;
    
    // Set CSS variables for use throughout the app
    document.documentElement.style.setProperty('--primary-color', weatherState.color.from);
    document.documentElement.style.setProperty('--secondary-color', weatherState.color.to);
    
    // Clear previous background animations
    backgroundAnimationContainer.innerHTML = '';
    
    // Apply weather-specific background animations
    applyBackgroundAnimation(weatherState.background);
    
    // Apply transition to all cards and containers
    const cards = document.querySelectorAll('.bg-white\\/60');
    cards.forEach(card => {
        card.style.transition = 'background-color 1000ms ease, box-shadow 1000ms ease';
    });
}

function applyBackgroundAnimation(weatherType) {
    backgroundAnimationContainer.innerHTML = ''; // Clear previous animations
    
    switch (weatherType) {
        case 'rainy':
            createRaindrops(100);
            break;
        case 'snowy':
            createSnowflakes(50);
            break;
        case 'thunder':
            createRaindrops(70);
            createThunderEffect();
            break;
        case 'cloudy':
            createClouds(8);
            break;
        case 'sunny':
            createSunEffect();
            break;
        case 'windy':
            createWindEffect();
            break;
        case 'foggy':
            createFogEffect();
            break;
        case 'hot':
            createHeatEffect();
            break;
        default:
            // Default subtle animation
            createClouds(3);
            break;
    }
}

// Background animation creation functions
function createRaindrops(count) {
    for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.classList.add('rain-drop');
        drop.style.left = `${Math.random() * 100}%`;
        drop.style.animationDuration = `${0.5 + Math.random() * 1}s`;
        drop.style.animationDelay = `${Math.random() * 2}s`;
        backgroundAnimationContainer.appendChild(drop);
    }
}

function createSnowflakes(count) {
    for (let i = 0; i < count; i++) {
        const flake = document.createElement('div');
        flake.classList.add('snow-flake');
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.opacity = 0.5 + Math.random() * 0.5;
        flake.style.width = flake.style.height = `${4 + Math.random() * 6}px`;
        flake.style.animationDuration = `${5 + Math.random() * 10}s`;
        flake.style.animationDelay = `${Math.random() * 5}s`;
        backgroundAnimationContainer.appendChild(flake);
    }
}

function createThunderEffect() {
    const thunder = document.createElement('div');
    thunder.classList.add('thunder-flash');
    backgroundAnimationContainer.appendChild(thunder);
}

function createClouds(count) {
    for (let i = 0; i < count; i++) {
        const size = 100 + Math.random() * 150;
        const cloud = document.createElement('div');
        cloud.classList.add('cloud');
        cloud.style.width = `${size}px`;
        cloud.style.height = `${size * 0.6}px`;
        cloud.style.top = `${Math.random() * 70}%`;
        cloud.style.opacity = 0.4 + Math.random() * 0.3;
        cloud.style.animationDuration = `${30 + Math.random() * 70}s`;
        cloud.style.animationDelay = `${-Math.random() * 30}s`;
        backgroundAnimationContainer.appendChild(cloud);
    }
}

function createSunEffect() {
    const sunRay = document.createElement('div');
    sunRay.classList.add('sun-ray');
    backgroundAnimationContainer.appendChild(sunRay);
}

function createWindEffect() {
    for (let i = 0; i < 20; i++) {
        const width = 50 + Math.random() * 150;
        const line = document.createElement('div');
        line.classList.add('wind-line');
        line.style.width = `${width}px`;
        line.style.top = `${Math.random() * 100}%`;
        line.style.opacity = 0.3 + Math.random() * 0.3;
        line.style.animationDuration = `${2 + Math.random() * 4}s`;
        line.style.animationDelay = `${Math.random() * 2}s`;
        backgroundAnimationContainer.appendChild(line);
    }
}

function createFogEffect() {
    const fogContainer = document.createElement('div');
    fogContainer.style.position = 'absolute';
    fogContainer.style.inset = '0';
    fogContainer.style.background = 'rgba(255, 255, 255, 0.3)';
    fogContainer.style.backdropFilter = 'blur(10px)';
    backgroundAnimationContainer.appendChild(fogContainer);
    
    createClouds(5);
}

function createHeatEffect() {
    // Heat haze effect with multiple sun rays
    for (let i = 0; i < 3; i++) {
        const sunRay = document.createElement('div');
        sunRay.classList.add('sun-ray');
        sunRay.style.top = `${20 + Math.random() * 60}%`;
        sunRay.style.left = `${20 + Math.random() * 60}%`;
        sunRay.style.animationDelay = `${Math.random() * 4}s`;
        backgroundAnimationContainer.appendChild(sunRay);
    }
}

async function getMovieRecommendation(weatherData) {
    const category = getWeatherCategory(weatherData);
    const weatherState = weatherToState[category] || weatherToState.default;
    
    // Get a random movie type from the category's recommended types
    const movieTypes = weatherState.movieTypes;
    const randomType = movieTypes[Math.floor(Math.random() * movieTypes.length)];
    
    // Fetch a movie based on the weather-appropriate genre/type
    try {
        const movieResponse = await fetch(`https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${randomType}&type=movie&r=json`);
        const movieData = await movieResponse.json();
        
        if (movieData.Response === 'False') {
            throw new Error('No movies found');
        }
        
        // Get a random movie from the results
        const randomMovieIndex = Math.floor(Math.random() * movieData.Search.length);
        const randomMovie = movieData.Search[randomMovieIndex];
        
        // Get detailed information about the selected movie
        const detailedResponse = await fetch(`https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${randomMovie.imdbID}&plot=full&r=json`);
        const detailedMovieData = await detailedResponse.json();
        
        // Add weather reasoning
        detailedMovieData.weatherReason = weatherState.reasoning;
        detailedMovieData.weatherEmotion = weatherState.emotion;
        
        return detailedMovieData;
    } catch (error) {
        console.error('Error fetching movie:', error);
        throw new Error(getTranslation('errors', 'movieError'));
    }
}

function updateMovieUI(movieData, weatherData) {
    const category = getWeatherCategory(weatherData);
    const weatherState = weatherToState[category] || weatherToState.default;
    
    const movieContent = movieRecommendationSection.querySelector('.movie-content');
    
    const html = `
        <div class="movie-card">
            <div class="movie-poster-container">
                <img src="${movieData.Poster !== 'N/A' ? movieData.Poster : 'https://via.placeholder.com/300x450?text=No+Poster+Available'}}" 
                     alt="${movieData.Title}" 
                     class="movie-poster">
            </div>
            <div class="movie-details">
                <h3 class="movie-title">${movieData.Title} (${movieData.Year})</h3>
                
                <div class="movie-meta">
                    <span>${movieData.Rated !== 'N/A' ? movieData.Rated : 'Unrated'}</span>
                    <span>${movieData.Runtime}</span>
                    <span>${movieData.Genre}</span>
                    ${movieData.imdbRating !== 'N/A' ? 
                        `<span class="movie-rating">
                            <i data-lucide="star" class="w-4 h-4 text-yellow-500"></i>
                            ${movieData.imdbRating}/10
                        </span>` : ''}
                </div>
                
                <p class="movie-plot">${movieData.Plot}</p>
                
                <div class="mt-3">
                    <strong>${getTranslation('movieDetails', 'director')}</strong> ${movieData.Director}<br>
                    <strong>${getTranslation('movieDetails', 'starring')}</strong> ${movieData.Actors}
                </div>
                
                <div class="weather-reason">
                    <p class="mb-2"><strong>${getTranslation('movieDetails', 'weatherOracleSays')}</strong></p>
                    <p>${getTranslation('movieDetails', 'basedOnWeather')} ${weatherData.name}${isChineseLanguage ? '' : ','} ${getTranslation('movieDetails', 'youreFeeling')} ${movieData.weatherEmotion}.</p>
                    <p class="mt-2">${movieData.weatherReason}</p>
                </div>
            </div>
        </div>
    `;
    
    movieContent.innerHTML = html;
    movieRecommendationSection.classList.remove('hidden');
    initialStateSection.classList.add('hidden');
    
    // Re-initialize icons
    lucide.createIcons();
}

function showLoading(isLoading) {
    if (isLoading) {
        loadingSection.classList.remove('hidden');
        initialStateSection.classList.add('hidden');
        movieRecommendationSection.classList.add('hidden');
    } else {
        loadingSection.classList.add('hidden');
    }
}

function showError(message) {
    // Create a notification element
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
    notification.textContent = message;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 4000);
    
    // Show initial state if movie recommendation isn't showing
    if (movieRecommendationSection.classList.contains('hidden')) {
        initialStateSection.classList.remove('hidden');
    }
}

// Prevent pinch zoom
window.addEventListener("wheel", (e)=> {
    const isPinching = e.ctrlKey
    if(isPinching) e.preventDefault()
}, { passive: false })
