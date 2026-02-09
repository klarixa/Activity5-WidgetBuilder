// API Widget Builder - Discovery Challenge
// Explore component-based architecture and dynamic UI generation
// LEARNING GOAL: Understanding modular programming and reusable components
// CONCEPT: State management in complex web applications

// Widget State Management - Study these patterns
// CONCEPT: Global State Variables
// LEARNING: These variables track the application's current state
// DEBUGGING TIP: Use console.log() to inspect these variables when debugging
// Think about: Why do we need to track state in web applications?
let activeWidget = null;      // Which widget is currently being configured
let widgetConfig = {};        // Current widget's configuration settings
let dashboardWidgets = [];    // Array of widgets added to the dashboard
let autoRefreshIntervals = new Map(); // Tracks automatic refresh timers

// API Keys and Configurations
const API_CONFIGS = {
    weather: {
        apiKey: '50808046c5ee439052bd598101cb8ce1', // Replace with actual OpenWeatherMap key
        baseUrl: 'https://api.openweathermap.org/data/2.5/weather'
    },
    pokemon: {
        baseUrl: 'https://pokeapi.co/api/v2/pokemon'
    },
    globalNews: {
        baseUrl: 'https://api.rss2json.com/v1/api.json?rss_url=',
        feeds: {
            WORLD: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
            US: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
            GB: 'https://news.google.com/rss?hl=en-GB&gl=GB&ceid=GB:en',
            IN: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en',
            AU: 'https://news.google.com/rss?hl=en-AU&gl=AU&ceid=AU:en',
            CA: 'https://news.google.com/rss?hl=en-CA&gl=CA&ceid=CA:en',
            DE: 'https://news.google.com/rss?hl=de&gl=DE&ceid=DE:de',
            FR: 'https://news.google.com/rss?hl=fr&gl=FR&ceid=FR:fr'
        }
    },
    animalFacts: {
        dog: 'https://dog.ceo/api/breeds/image/random',
        cat: 'https://api.thecatapi.com/v1/images/search',
        fox: 'https://randomfox.ca/floof/'
    },
    quotes: {
        baseUrl: 'https://quotable.io/random'
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function () {
    // Application initialized
});



// Widget Loading
// CONCEPT: Dynamic Component Loading
// LEARNING GOAL: Understanding how to load and initialize different UI components
async function loadWidget(widgetType) {
    // CONCEPT: State Management
    // LEARNING: Track which widget is currently active
    activeWidget = widgetType;

    // CONCEPT: DOM Manipulation
    // LEARNING: Programmatically show/hide UI elements
    // DEBUGGING TIP: Check if elements exist before manipulating them
    document.getElementById('widgetContainer').style.display = 'block';
    document.getElementById('widgetTitle').textContent = getWidgetTitle(widgetType);

    // CONCEPT: Template System
    // LEARNING: Reusing HTML templates for different widget types
    // HINT: Templates are hidden HTML that we clone and modify
    // WATCH OUT: Make sure template selectors match your HTML
    const template = document.querySelector(`.widget-template[data-widget="${widgetType}"]`);
    const widgetContent = document.getElementById('widgetContent');

    if (template) {
        // CONCEPT: Dynamic HTML Generation
        // LEARNING: Copy template content into the active widget area
        widgetContent.innerHTML = template.innerHTML;

        // CONCEPT: Asynchronous Initialization
        // LEARNING: Some widgets need to fetch data before they're ready
        // DEBUGGING TIP: Watch the Network tab to see API calls
        await initializeWidget(widgetType);
    }

    // CONCEPT: User Experience
    // LEARNING: Smooth scrolling provides better user experience
    // UX PRINCIPLE: Guide users' attention to new content
    document.getElementById('widgetContainer').scrollIntoView({ behavior: 'smooth' });
}

function getWidgetTitle(widgetType) {
    const titles = {
        weather: '🌤️ Weather Dashboard',
        pokemon: '🔴 Pokemon Explorer',
        globalNews: '🌐 Global News Explorer'
    };
    return titles[widgetType] || 'Widget';
}

// Widget Initialization
// TODO 1: Basic Widget Initialization (Easy)
// LEARNING GOAL: Understanding how to initialize different widget types
// SUCCESS CRITERIA:
//   - Switch statement correctly identifies widget type
//   - Default data loads for each widget (London for weather, pikachu for pokemon, etc.)
//   - Error handling catches and displays initialization failures
// DEBUGGING TIP: Check browser console for initialization errors
// HINT: Use the helper functions already provided (loadWeatherData, loadPokemonData, etc.)
async function initializeWidget(widgetType) {
    try {
        switch (widgetType) {
            case 'weather':
                await loadWeatherData(widgetConfig.defaultCity || 'London');
                break;
            case 'pokemon':
                await loadPokemonData(widgetConfig.defaultPokemon || 'pikachu');
                break;
            case 'animalFacts':
                await loadAnimalData(widgetConfig.animalType || 'dog');
                break;
            case 'quotes':
                await loadQuoteData();
                break;
            case 'globalNews':
                await loadGlobalNewsData(widgetConfig.newsCountry || 'WORLD');
                break;
        }
    } catch (error) {
        console.error(`Error initializing ${widgetType} widget:`, error);
        showWidgetError(error.message);
    }
}

// Weather Widget Functions
async function updateWeather() {
    const city = document.getElementById('weatherCity').value.trim();
    if (!city) {
        alert('Please enter a city name');
        return;
    }

    await loadWeatherData(city);
}

async function loadWeatherData(city) {
    const display = document.getElementById('weatherDisplay');
    display.innerHTML = '<div class="loading">Loading weather data...</div>';

    try {
        const units = document.querySelector('input[name="weatherUnits"]:checked')?.value || 'metric';
        const apiKey = API_CONFIGS.weather.apiKey;

        // CONCEPT: Using Real APIs
        // If we have a demo key, we use simulations. If we have a real key, we fetch.
        let weatherData;
        if (apiKey && apiKey !== 'demo_key') {
            const url = `${API_CONFIGS.weather.baseUrl}?q=${city}&units=${units}&appid=${apiKey}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('City not found');
            const data = await response.json();

            weatherData = {
                name: data.name,
                country: data.sys.country,
                temp: Math.round(data.main.temp),
                feelsLike: Math.round(data.main.feels_like),
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                pressure: data.main.pressure,
                description: data.weather[0].description
            };
        } else {
            weatherData = await simulateWeatherAPI(city);
        }

        const tempSymbol = units === 'metric' ? '°C' : '°F';

        display.innerHTML = `
            <div class="organized-card">
                <div class="row">
                    <div class="col media-col">
                        <div class="weather-display" style="width: 100%;">
                            <div class="weather-temp" style="font-size: 5em;">${weatherData.temp}${tempSymbol}</div>
                            <div class="weather-description">${weatherData.description}</div>
                        </div>
                    </div>
                    <div class="col info-col">
                        <h3>${weatherData.name}, ${weatherData.country}</h3>
                        <div class="weather-details">
                            <div class="weather-detail">
                                <strong>Feels like</strong><br>
                                ${weatherData.feelsLike}${tempSymbol}
                            </div>
                            <div class="weather-detail">
                                <strong>Humidity</strong><br>
                                ${weatherData.humidity}%
                            </div>
                            <div class="weather-detail">
                                <strong>Wind</strong><br>
                                ${weatherData.windSpeed} ${units === 'metric' ? 'm/s' : 'mph'}
                            </div>
                            <div class="weather-detail">
                                <strong>Pressure</strong><br>
                                ${weatherData.pressure} hPa
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Weather Error</h3>
            <p>${error.message}</p>
        </div>`;
    }
}

// Pokemon Widget Functions
async function searchPokemon() {
    const name = document.getElementById('pokemonName').value.trim().toLowerCase();
    if (!name) {
        alert('Please enter a Pokemon name or ID');
        return;
    }

    await loadPokemonData(name);
}

async function randomPokemon() {
    const randomId = Math.floor(Math.random() * 1010) + 1;
    await loadPokemonData(randomId.toString());
}

// TODO 3: Multi-API Integration (Hard)
// LEARNING GOAL: Fetching and combining data from multiple API sources
// SUCCESS CRITERIA:
//   - Successfully fetch data from PokeAPI (free, no key needed)
//   - Handle API response errors gracefully (404 for not found, network errors)
//   - Parse JSON response and extract relevant data (name, sprites, stats, types)
//   - Display data in a user-friendly format with images and stats
// DEBUGGING TIP: Test with both valid (pikachu, 25) and invalid (zzz, 99999) identifiers
// HINT: PokeAPI accepts both names (pikachu) and IDs (25) as identifiers
// WATCH OUT: API returns 404 for invalid Pokemon, handle this with try-catch
// EXTENSION: Add support for fetching evolution chain or Pokemon abilities
async function loadPokemonData(identifier) {
    const display = document.getElementById('pokemonDisplay');
    display.innerHTML = '<div class="loading">Loading Pokemon data...</div>';

    try {
        const response = await fetch(`${API_CONFIGS.pokemon.baseUrl}/${identifier}`);

        if (!response.ok) {
            throw new Error('Pokemon not found');
        }

        const pokemon = await response.json();

        const showShiny = document.getElementById('showShiny')?.checked || false;
        const showStats = document.getElementById('showStats')?.checked || true;

        const spriteUrl = showShiny && pokemon.sprites.front_shiny
            ? pokemon.sprites.front_shiny
            : pokemon.sprites.front_default;

        // EXTENSION: Fetching evolution chain or abilities
        const abilitiesHtml = pokemon.abilities
            .map(a => `<span class="pokemon-type" style="background: var(--pastel-blue);">${a.ability.name}</span>`)
            .join(' ');

        let evolutionHtml = '';
        const showEvolution = document.getElementById('configShowEvolution')?.checked || widgetConfig.showEvolution || false;

        if (showEvolution) {
            try {
                const speciesRes = await fetch(pokemon.species.url);
                const speciesData = await speciesRes.json();
                const evoRes = await fetch(speciesData.evolution_chain.url);
                const evoData = await evoRes.json();

                const chain = [];
                let current = evoData.chain;
                while (current) {
                    chain.push(current.species.name);
                    current = current.evolves_to[0];
                }

                evolutionHtml = `
                    <div class="pokemon-evolution" style="margin-top: 15px;">
                        <p><strong>Evolution:</strong></p>
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            ${chain.map((name, index) => `
                                <span class="${name === pokemon.name ? 'pokemon-type active' : 'pokemon-type'}" 
                                      style="cursor: pointer; ${name === pokemon.name ? 'border: 2px solid var(--primary);' : ''}"
                                      onclick="loadPokemonData('${name}')">${name}</span>
                                ${index < chain.length - 1 ? '<span>➔</span>' : ''}
                            `).join('')}
                        </div>
                    </div>
                `;
            } catch (e) {
                console.warn('Failed to load evolution chain', e);
            }
        }

        let statsHtml = '';
        if (showStats) {
            statsHtml = `
                <div class="pokemon-stats">
                    ${pokemon.stats.map(stat => `
                        <div class="pokemon-stat">
                            <span>${stat.stat.name}</span>
                            <span>${stat.base_stat}</span>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        display.innerHTML = `
            <div class="organized-card">
                <div class="row">
                    <div class="col media-col">
                        <div style="background: var(--pastel-green); border-radius: 50%; padding: 20px; text-align: center;">
                            <img src="${spriteUrl}" alt="${pokemon.name}" class="pokemon-img" style="width: 200px; filter: drop-shadow(0 10px 15px rgba(0,0,0,0.1));">
                        </div>
                    </div>
                    <div class="col info-col">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <h3>${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</h3>
                            <span style="font-size: 1.5rem; color: var(--text-muted); font-weight: 700;">#${pokemon.id.toString().padStart(3, '0')}</span>
                        </div>
                        <p style="margin-bottom: 8px;"><strong>Types:</strong> ${pokemon.types.map(t => `<span class="pokemon-type">${t.type.name}</span>`).join(' ')}</p>
                        <p style="margin-bottom: 8px;"><strong>Abilities:</strong> ${abilitiesHtml}</p>
                        <p style="margin-bottom: 8px;"><strong>Dimensions:</strong> ${pokemon.height / 10}m | ${pokemon.weight / 10}kg</p>
                        ${evolutionHtml}
                        ${statsHtml}
                    </div>
                </div>
            </div>
        `;

        document.getElementById('pokemonName').value = pokemon.name;

    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Pokemon Error</h3>
            <p>${error.message}</p>
        </div>`;
    }
}

function toggleShiny() {
    if (activeWidget === 'pokemon') {
        const currentName = document.getElementById('pokemonName').value;
        if (currentName) {
            loadPokemonData(currentName);
        }
    }
}

function toggleStats() {
    if (activeWidget === 'pokemon') {
        const currentName = document.getElementById('pokemonName').value;
        if (currentName) {
            loadPokemonData(currentName);
        }
    }
}

// Global News Widget Functions
async function updateGlobalNews() {
    const country = document.getElementById('newsCountry').value;
    await loadGlobalNewsData(country);
}

async function refreshGlobalNews() {
    const country = document.getElementById('newsCountry').value;
    await loadGlobalNewsData(country);
}

async function loadGlobalNewsData(country = 'WORLD') {
    const display = document.getElementById('globalNewsDisplay');
    display.innerHTML = '<div class="loading">Fetching international news...</div>';

    try {
        const feedUrl = API_CONFIGS.globalNews.feeds[country] || API_CONFIGS.globalNews.feeds.WORLD;
        const response = await fetch(`${API_CONFIGS.globalNews.baseUrl}${encodeURIComponent(feedUrl)}`);
        const data = await response.json();

        if (data.status !== 'ok') throw new Error('Could not fetch global news');

        const articles = data.items.slice(0, 5);

        display.innerHTML = `
            <div class="news-list">
                ${articles.map(article => `
                    <div class="organized-card" style="margin-bottom: 20px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 20px;">
                        <div class="row">
                            ${article.thumbnail ? `
                            <div class="col media-col" style="flex: 0 0 150px;">
                                <img src="${article.thumbnail}" alt="${article.title}" style="height: 100px; object-fit: cover; border-radius: 8px;">
                            </div>
                            ` : ''}
                            <div class="col info-col">
                                <h4 style="font-size: 1.1rem; margin-bottom: 8px;">${article.title}</h4>
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <small>${new Date(article.pubDate).toLocaleDateString()}</small>
                                    <a href="${article.link}" target="_blank" class="btn btn-sm btn-outline">Read More</a>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

    } catch (error) {
        display.innerHTML = `<div class="error"><h3>Global News Error</h3><p>${error.message}</p></div>`;
    }
}

// Quotes Widget Functions
async function updateQuotes() {
    await loadQuoteData();
}

async function getNewQuote() {
    await loadQuoteData();
}

async function loadQuoteData() {
    const display = document.getElementById('quotesDisplay');
    display.innerHTML = '<div class="loading">Loading inspirational quote...</div>';

    try {
        // For demo purposes, use predefined quotes
        // In production, use actual quotes API
        const quotes = [
            {
                content: "The only way to do great work is to love what you do.",
                author: "Steve Jobs"
            },
            {
                content: "Innovation distinguishes between a leader and a follower.",
                author: "Steve Jobs"
            },
            {
                content: "Life is what happens to you while you're busy making other plans.",
                author: "John Lennon"
            },
            {
                content: "The future belongs to those who believe in the beauty of their dreams.",
                author: "Eleanor Roosevelt"
            },
            {
                content: "It is during our darkest moments that we must focus to see the light.",
                author: "Aristotle"
            }
        ];

        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

        display.innerHTML = `
            <div class="quote-text">"${randomQuote.content}"</div>
            <div class="quote-author">— ${randomQuote.author}</div>
        `;

    } catch (error) {
        display.innerHTML = `<div class="error">
            <h3>Quote Error</h3>
            <p>Could not load inspirational quote</p>
        </div>`;
    }
}
// LEARNING GOAL: Implementing auto-refresh with intervals and event handling
// SUCCESS CRITERIA:
//   - Toggle auto-refresh on/off based on checkbox state
//   - Store interval ID in autoRefreshIntervals Map for later cleanup
//   - Clear interval when auto-refresh is disabled
//   - Only refresh the active widget (avoid refreshing inactive widgets)
// DEBUGGING TIP: Use console.log to track when intervals are created/cleared
// HINT: setInterval returns an ID that you need to store for clearInterval
// WATCH OUT: Always clear intervals when toggling off to prevent memory leaks
// EXTENSION: Add different refresh rates for different widget types
function toggleAutoRefresh() {
    const autoRefresh = document.getElementById('newsAutoRefresh')?.checked ||
        document.getElementById('autoRefresh')?.checked ||
        document.getElementById('configAutoRefresh')?.checked ||
        document.getElementById('configAutoRefreshQuotes')?.checked;

    if (autoRefreshIntervals.has(activeWidget)) {
        clearInterval(autoRefreshIntervals.get(activeWidget));
        autoRefreshIntervals.delete(activeWidget);
    }

    if (autoRefresh && activeWidget) {
        // 5 mins for weather/news, 30s for others
        const intervalTime = (activeWidget === 'weather' || activeWidget === 'globalNews') ? 300000 : 30000;

        const interval = setInterval(() => {
            refreshWidget();
        }, intervalTime);

        autoRefreshIntervals.set(activeWidget, interval);
    }
}

// Widget Controls
async function refreshWidget() {
    if (activeWidget) {
        await initializeWidget(activeWidget);
    }
}



function closeWidget() {
    document.getElementById('widgetContainer').style.display = 'none';

    // Clear any auto-refresh intervals
    autoRefreshIntervals.forEach((interval, key) => {
        clearInterval(interval);
    });
    autoRefreshIntervals.clear();

    activeWidget = null;
}

// Dashboard Functions
function showDashboard() {
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
}

function addWidgetToDashboard() {
    // CONCEPT: Input Validation and Error Prevention
    // LEARNING: Always validate user actions before proceeding
    // UX PRINCIPLE: Provide clear error messages when actions can't be completed
    if (!activeWidget) {
        alert('Please select a widget first');
        return;
    }

    // CONCEPT: Object Creation and Data Structure
    // LEARNING: Create consistent data structures for managing collections
    // DEBUGGING TIP: Use unique IDs to track items in collections
    // WATCH OUT: Date.now() provides millisecond timestamps for unique IDs
    const widget = {
        id: Date.now(),                          // Unique identifier
        type: activeWidget,                      // Widget type (weather, pokemon, etc.)
        title: getWidgetTitle(activeWidget),     // Display title
        config: { ...widgetConfig }              // Copy of current configuration
    };

    // CONCEPT: Array Management and State Updates
    // LEARNING: Add items to arrays and trigger UI updates
    // DEBUGGING TIP: console.log(dashboardWidgets) to see all widgets
    dashboardWidgets.push(widget);
    renderDashboard();
    showDashboard();
}

// TODO 5: Dashboard Layout Management (Hard)
// LEARNING GOAL: Dynamic UI generation and array-based rendering
// SUCCESS CRITERIA:
//   - Render all widgets from dashboardWidgets array
//   - Each widget displays with correct title and remove button
//   - Empty state message shows when no widgets are added
//   - Mini-widget placeholders are initialized after rendering
// DEBUGGING TIP: Use console.log(dashboardWidgets) to inspect the widget array
// HINT: Use .map() to transform widget objects into HTML strings, then .join('') to combine
// WATCH OUT: Each widget needs a unique data-widget-id for removal functionality
// EXTENSION: Add drag-and-drop to reorder widgets in the dashboard
function renderDashboard() {
    const grid = document.getElementById('dashboardGrid');

    if (dashboardWidgets.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">No widgets added yet. Configure a widget and click "Add to Dashboard".</p>';
        return;
    }

    grid.innerHTML = dashboardWidgets.map(widget => `
        <div class="dashboard-widget" data-widget-id="${widget.id}" draggable="true" ondragstart="handleDragStart(event)" ondragover="handleDragOver(event)" ondrop="handleDrop(event)">
            <button class="remove-widget" onclick="removeFromDashboard(${widget.id})">×</button>
            <h3>${widget.title}</h3>
            <div class="mini-widget" id="mini-${widget.id}">
                <div class="loading">Loading...</div>
            </div>
        </div>
    `).join('');

    // Initialize mini widgets
    dashboardWidgets.forEach(widget => {
        initializeMiniWidget(widget);
    });
}

// EXTENSION: Drag and Drop support
let draggedWidgetId = null;

function handleDragStart(e) {
    draggedWidgetId = e.target.getAttribute('data-widget-id');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDrop(e) {
    e.preventDefault();
    const targetId = e.target.closest('.dashboard-widget')?.getAttribute('data-widget-id');

    if (targetId && draggedWidgetId && targetId !== draggedWidgetId) {
        const fromIndex = dashboardWidgets.findIndex(w => w.id == draggedWidgetId);
        const toIndex = dashboardWidgets.findIndex(w => w.id == targetId);

        const [movedWidget] = dashboardWidgets.splice(fromIndex, 1);
        dashboardWidgets.splice(toIndex, 0, movedWidget);

        renderDashboard();
    }
}

function removeFromDashboard(widgetId) {
    dashboardWidgets = dashboardWidgets.filter(w => w.id !== widgetId);
    renderDashboard();
}

function clearDashboard() {
    dashboardWidgets = [];
    renderDashboard();
}

function exportDashboard() {
    const data = {
        widgets: dashboardWidgets,
        exported: new Date().toISOString(),
        version: '1.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'widget-dashboard.json';
    a.click();

    URL.revokeObjectURL(url);
}

function initializeMiniWidget(widget) {
    const container = document.getElementById(`mini-${widget.id}`);
    if (!container) return;

    switch (widget.type) {
        case 'weather':
            container.innerHTML = '🌤️ Weather';
            break;
        case 'pokemon':
            container.innerHTML = '🔴 Pokemon';
            break;
        case 'animalFacts':
            container.innerHTML = '🐾 Animals';
            break;
        case 'globalNews':
            container.innerHTML = '🌐 World News';
            break;
        case 'quotes':
            container.innerHTML = '💭 Quotes';
            break;
    }
}

// Utility Functions
function showWidgetError(message) {
    const content = document.getElementById('widgetContent');
    content.innerHTML = `
    < div class="error" >
            <h3>Widget Error</h3>
            <p>${message}</p>
            <button onclick="refreshWidget()" class="btn btn-primary">Try Again</button>
        </div >
    `;
}

// Simulate APIs for demo purposes
async function simulateWeatherAPI(city) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const cities = {
        'london': { name: 'London', country: 'GB', temp: 15, feelsLike: 13, humidity: 72, windSpeed: 3.2, pressure: 1013, description: 'partly cloudy' },
        'paris': { name: 'Paris', country: 'FR', temp: 18, feelsLike: 16, humidity: 65, windSpeed: 2.8, pressure: 1015, description: 'clear sky' },
        'tokyo': { name: 'Tokyo', country: 'JP', temp: 22, feelsLike: 24, humidity: 58, windSpeed: 4.1, pressure: 1009, description: 'light rain' },
        'new york': { name: 'New York', country: 'US', temp: 12, feelsLike: 10, humidity: 68, windSpeed: 5.2, pressure: 1012, description: 'overcast clouds' }
    };

    const cityData = cities[city.toLowerCase()] || {
        name: city,
        country: 'Unknown',
        temp: Math.floor(Math.random() * 30) + 5,
        feelsLike: Math.floor(Math.random() * 30) + 5,
        humidity: Math.floor(Math.random() * 40) + 40,
        windSpeed: Math.floor(Math.random() * 10) + 1,
        pressure: Math.floor(Math.random() * 50) + 990,
        description: 'clear sky'
    };

    return cityData;
}


// Minimal configuration panel and animal widget helpers
function customizeWidget() {
    if (!activeWidget) {
        alert('Please open a widget first to customize it.');
        return;
    }

    // Remove existing controls
    const existing = document.getElementById('configControls');
    if (existing) existing.remove();

    const container = document.getElementById('widgetContent');
    const controls = document.createElement('div');
    controls.id = 'configControls';
    controls.className = 'config-controls';
    let html = `<h3 style="margin-top:0">Customize ${getWidgetTitle(activeWidget)}</h3>`;

    switch (activeWidget) {
        case 'weather':
            html += `
                <label>Units:</label>
                <label><input type="radio" name="configWeatherUnits" value="metric" ${widgetConfig.units !== 'imperial' ? 'checked' : ''}> °C</label>
                <label><input type="radio" name="configWeatherUnits" value="imperial" ${widgetConfig.units === 'imperial' ? 'checked' : ''}> °F</label>
            `;
            break;
        case 'pokemon':
            html += `
                <label><input type="checkbox" id="configShowShiny" ${widgetConfig.showShiny ? 'checked' : ''}> Show Shiny</label>
                <label><input type="checkbox" id="configShowStats" ${widgetConfig.showStats !== false ? 'checked' : ''}> Show Stats</label>
                <label><input type="checkbox" id="configShowEvolution" ${widgetConfig.showEvolution ? 'checked' : ''}> Show Evolution</label>
            `;
            break;
        case 'animalFacts':
            html += `
                <label>Animal Type:</label>
                <select id="configAnimalType">
                    <option value="dog" ${widgetConfig.animalType === 'dog' ? 'selected' : ''}>Dog</option>
                    <option value="cat" ${widgetConfig.animalType === 'cat' ? 'selected' : ''}>Cat</option>
                    <option value="fox" ${widgetConfig.animalType === 'fox' ? 'selected' : ''}>Fox</option>
                </select>
            `;
            break;
        case 'globalNews':
            html += `
                <label>Country:</label>
                <select id="configNewsCountry">
                    <option value="WORLD">Global</option>
                    <option value="US">US</option>
                    <option value="GB">GB</option>
                    <option value="IN">IN</option>
                </select>
            `;
            break;
        case 'quotes':
            html += `
                <label><input type="checkbox" id="configAutoRefreshQuotes" ${widgetConfig.autoRefresh ? 'checked' : ''}> Auto-refresh</label>
            `;
            break;
        default:
            html += `<p>No configurable options for this widget.</p>`;
    }

    html += `
        <div style="margin-top:10px; display:flex; gap:8px;">
            <button class="btn btn-primary" onclick="applyConfig()">Apply</button>
            <button class="btn btn-outline" onclick="resetConfig()">Reset</button>
        </div>
    `;

    controls.innerHTML = html;
    container.prepend(controls);
}

function applyConfig() {
    // Read simple config controls and apply to widgetConfig
    if (!activeWidget) return;

    switch (activeWidget) {
        case 'weather': {
            const unit = document.querySelector('input[name="configWeatherUnits"]:checked')?.value || 'metric';
            widgetConfig.units = unit;
            break;
        }
        case 'pokemon': {
            widgetConfig.showShiny = !!document.getElementById('configShowShiny')?.checked;
            widgetConfig.showStats = !!document.getElementById('configShowStats')?.checked;
            widgetConfig.showEvolution = !!document.getElementById('configShowEvolution')?.checked;
            break;
        }
        case 'animalFacts': {
            widgetConfig.animalType = document.getElementById('configAnimalType')?.value || 'dog';
            break;
        }
        case 'globalNews': {
            widgetConfig.newsCountry = document.getElementById('configNewsCountry')?.value || 'WORLD';
            break;
        }
        case 'quotes': {
            widgetConfig.autoRefresh = !!document.getElementById('configAutoRefreshQuotes')?.checked;
            break;
        }
    }

    const controls = document.getElementById('configControls');
    if (controls) controls.remove();

    refreshWidget();
}

function resetConfig() {
    widgetConfig = {};
    const controls = document.getElementById('configControls');
    if (controls) controls.remove();
    refreshWidget();
}

async function loadAnimalData(type = 'dog') {
    const display = document.getElementById('animalDisplay');
    if (!display) return;
    display.innerHTML = '<div class="loading">Finding a cute friend...</div>';

    try {
        let url = API_CONFIGS.animalFacts[type];
        if (!url) url = API_CONFIGS.animalFacts.dog;

        const res = await fetch(url);
        const data = await res.json();
        let imgUrl = '';

        if (type === 'dog') {
            imgUrl = data.message || data.url || '';
        } else if (type === 'cat') {
            imgUrl = Array.isArray(data) ? (data[0]?.url || '') : (data[0]?.url || data.url || '');
        } else if (type === 'fox') {
            imgUrl = data.image || data[0]?.image || '';
        }

        if (!imgUrl) throw new Error('No image returned');

        display.innerHTML = `<div style="text-align:center;"><img src="${imgUrl}" alt="${type}" style="max-width:100%; border-radius:8px;"></div>`;
    } catch (e) {
        display.innerHTML = `<div class="error"><p>Couldn't load animal image</p></div>`;
    }
}

function updateAnimal() {
    const type = document.getElementById('animalType')?.value || widgetConfig.animalType || 'dog';
    loadAnimalData(type);
}

function refreshAnimal() {
    updateAnimal();
}



// Export functions for global access
window.loadWidget = loadWidget;
window.refreshWidget = refreshWidget;
window.customizeWidget = customizeWidget;
window.closeWidget = closeWidget;
window.updateWeather = updateWeather;
window.searchPokemon = searchPokemon;
window.randomPokemon = randomPokemon;
window.toggleShiny = toggleShiny;
window.toggleStats = toggleStats;
window.updateGlobalNews = updateGlobalNews;
window.refreshGlobalNews = refreshGlobalNews;
window.updateAnimal = updateAnimal;
window.refreshAnimal = refreshAnimal;
window.updateQuotes = updateQuotes;
window.getNewQuote = getNewQuote;
window.toggleAutoRefresh = toggleAutoRefresh;
window.applyConfig = applyConfig;
window.resetConfig = resetConfig;
window.addWidgetToDashboard = addWidgetToDashboard;
window.removeFromDashboard = removeFromDashboard;
window.clearDashboard = clearDashboard;
window.exportDashboard = exportDashboard;

/*
========================================================================================
STUDENT INSTRUCTIONS: API Widget Builder Challenge
========================================================================================

OVERVIEW:
This activity teaches you how to build a modular widget system that integrates multiple
APIs into a customizable dashboard. You'll learn component-based architecture, state
management, and how to coordinate multiple data sources in a single application.

WHAT'S ALREADY WORKING (65-70% COMPLETE):
✅ Widget loading system with templates
✅ Four different widgets (Weather, Pokemon, Space, Quotes)
✅ All API fetch functions are implemented
✅ Display functions for showing data
✅ Basic styling and layout

YOUR TASKS (30-35% TO COMPLETE):

========================================================================================
TODO 1: Basic Widget Initialization (Easy) - 15 minutes
========================================================================================
LOCATION: Line 115 - initializeWidget() function

WHAT YOU'LL LEARN:
- How to initialize different widget types with default data
- Using switch statements for multi-option logic
- Async/await patterns for sequential operations

SUCCESS CRITERIA:
✓ All four widget types load with their default data
✓ Weather widget shows London weather
✓ Pokemon widget shows Pikachu
✓ Space widget shows Astronomy Picture of the Day
✓ Quotes widget shows a random inspirational quote

TESTING STEPS:
1. Click each widget button in the Widget Library
2. Verify default data loads correctly
3. Check browser console for any initialization errors
4. Try clicking widgets multiple times

DEBUGGING TIPS:
- Open Developer Tools (F12) → Console tab
- Look for error messages during widget initialization
- Use console.log(widgetType) to see which widget is being loaded
- Verify that helper functions (loadWeatherData, etc.) are called

========================================================================================
TODO 2: Widget Configuration System (Medium) - 20 minutes
========================================================================================
LOCATION: Line 505 - loadWidgetConfig() function

WHAT YOU'LL LEARN:
- Dynamic HTML generation based on application state
- Creating different UI controls (inputs, selects, checkboxes)
- Designing user-friendly configuration interfaces

SUCCESS CRITERIA:
✓ Configuration panel appears when clicking "Customize" button
✓ Each widget type shows appropriate configuration options
✓ Weather widget offers units selection (Celsius/Fahrenheit)
✓ Pokemon widget has display options (shiny, stats)
✓ All input elements have correct IDs for later reference

TESTING STEPS:
1. Load a widget (e.g., Weather widget)
2. Click the "Customize" button
3. Verify configuration controls appear
4. Switch to different widgets and check their config options
5. Inspect HTML to verify input IDs are correct

DEBUGGING TIPS:
- Check that activeWidget variable is set correctly
- Use console.log(activeWidget) before the switch statement
- Verify configControls element exists: console.log(configControls)
- Test with all four widget types

========================================================================================
TODO 3: Multi-API Integration (Hard) - 30 minutes
========================================================================================
LOCATION: Line 230 - loadPokemonData() function

WHAT YOU'LL LEARN:
- Integrating with real-world APIs (PokeAPI)
- Handling different response formats
- Error handling for network failures and invalid data
- Parsing complex JSON structures

SUCCESS CRITERIA:
✓ Successfully fetch Pokemon data using name or ID
✓ Display Pokemon sprite image
✓ Show Pokemon stats (HP, Attack, Defense, etc.)
✓ Handle errors gracefully (invalid Pokemon names)
✓ Support both shiny and normal forms

API ENDPOINTS:
- PokeAPI Base: https://pokeapi.co/api/v2/pokemon
- Get Pokemon by name: https://pokeapi.co/api/v2/pokemon/pikachu
- Get Pokemon by ID: https://pokeapi.co/api/v2/pokemon/25

TESTING STEPS:
1. Load Pokemon widget and verify "pikachu" appears
2. Search for "charizard" - should show fire Pokemon
3. Try searching by ID: "25" should show Pikachu
4. Test error handling: search "zzz" (invalid Pokemon)
5. Toggle "Show Shiny" checkbox and verify sprite changes

DEBUGGING TIPS:
- Log the full API response: console.log(pokemon)
- Check response.ok before parsing JSON
- Verify sprite URLs: console.log(pokemon.sprites.front_default)
- Test with these valid Pokemon: pikachu, charizard, bulbasaur, eevee
- Test with these IDs: 1, 25, 150 (Bulbasaur, Pikachu, Mewtwo)

COMMON ERRORS:
- "Pokemon not found" → Check spelling or try a different name
- "Cannot read property 'sprites'" → API response may be malformed
- Network error → Check internet connection

========================================================================================
TODO 4: Widget Communication & Events (Medium) - 25 minutes
========================================================================================
LOCATION: Line 479 - toggleAutoRefresh() function

WHAT YOU'LL LEARN:
- Using JavaScript intervals for periodic tasks
- Managing interval IDs to prevent memory leaks
- Event-driven programming with checkboxes
- Map data structure for storing interval references

SUCCESS CRITERIA:
✓ Auto-refresh checkbox toggles periodic updates
✓ Quotes refresh every 30 seconds when enabled
✓ Interval stops cleanly when checkbox is unchecked
✓ No memory leaks from orphaned intervals

TESTING STEPS:
1. Load the Quotes widget
2. Enable "Auto-refresh" checkbox
3. Watch quotes change every 30 seconds
4. Disable checkbox and verify updates stop
5. Re-enable and verify it works again
6. Check console for interval creation/cleanup logs

DEBUGGING TIPS:
- Log interval creation: console.log('Interval created:', interval)
- Log interval cleanup: console.log('Interval cleared')
- Check autoRefreshIntervals Map: console.log(autoRefreshIntervals)
- Verify only one interval exists at a time
- Use setInterval documentation: https://developer.mozilla.org/en-US/docs/Web/API/setInterval

EXTENSION CHALLENGE:
- Add different refresh rates for different widgets
- Weather: 5 minutes (300000ms)
- Quotes: 30 seconds (30000ms)
- Space: 1 hour (3600000ms)

========================================================================================
TODO 5: Dashboard Layout Management (Hard) - 30 minutes
========================================================================================
LOCATION: Line 654 - renderDashboard() function

WHAT YOU'LL LEARN:
- Array-based rendering patterns
- Dynamic HTML generation with .map() and .join()
- Managing collections of UI components
- Event delegation and data attributes

SUCCESS CRITERIA:
✓ Dashboard displays all added widgets in a grid layout
✓ Each widget shows correct title and icon
✓ Remove button (×) works for each widget
✓ Empty state message when no widgets are added
✓ Dashboard updates automatically when widgets are added/removed

TESTING STEPS:
1. Configure a Weather widget and click "Add to Dashboard"
2. Verify widget appears in the dashboard grid
3. Add more widgets (Pokemon, Space, Quotes)
4. Click the × button to remove a widget
5. Remove all widgets and verify empty state message
6. Click "Export Dashboard" to test JSON export

DEBUGGING TIPS:
- Log dashboardWidgets array: console.log(dashboardWidgets)
- Verify each widget has unique ID: console.log(widget.id)
- Check grid innerHTML after rendering
- Test with 1, 3, and 6+ widgets to see grid behavior
- Inspect data-widget-id attributes in DevTools

ADVANCED DEBUGGING:
- Use Array.map() documentation: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map
- Template literals guide: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals

========================================================================================
LEARNING PATH (Recommended Order):
========================================================================================

BEGINNER (Start Here):
1. Complete TODO 1 first - it's the easiest and gets widgets working
2. Test all four widget types to understand the system
3. Read through existing code to see patterns

INTERMEDIATE:
4. Complete TODO 2 to add configuration controls
5. Complete TODO 4 to add auto-refresh functionality
6. Experiment with different configuration options

ADVANCED:
7. Complete TODO 3 for real API integration
8. Complete TODO 5 for dashboard management
9. Try the extension challenges below

========================================================================================
EXTENSION CHALLENGES (For Advanced Students):
========================================================================================

🌟 CHALLENGE 1: Add a fifth widget type
- Choose an API from this list: https://github.com/public-apis/public-apis
- Create a new widget template in HTML
- Add API integration in script.js
- Add configuration options

🌟 CHALLENGE 2: Widget persistence
- Save dashboard layout to localStorage
- Load saved widgets on page refresh
- Add "Load Saved Dashboard" button

🌟 CHALLENGE 3: Widget customization
- Allow users to resize widgets
- Add color theme options (dark mode, light mode)
- Create widget presets (News Dashboard, Gaming Dashboard, etc.)

🌟 CHALLENGE 4: Advanced API features
- Add pagination for Pokemon list (previous/next buttons)
- Show 7-day weather forecast instead of current weather
- Display multiple Mars rover photos in a carousel

🌟 CHALLENGE 5: Dashboard analytics
- Track which widgets are used most
- Show "Most Popular Widget" badge
- Add usage statistics to dashboard

========================================================================================
API DOCUMENTATION:
========================================================================================

WEATHER API (Simulated):
- This activity uses simulated weather data for offline testing
- Production version would use: https://openweathermap.org/api
- Cities available: London, Paris, Tokyo, New York

POKEMON API (Real - No Key Required):
- Base URL: https://pokeapi.co/api/v2
- Documentation: https://pokeapi.co/docs/v2
- No rate limits for reasonable usage
- Returns JSON with sprites, stats, types, abilities

NASA API (Simulated):
- This activity uses simulated NASA data
- Production version would use: https://api.nasa.gov/
- Requires free API key from NASA
- Available data: APOD, Mars Rover, Near Earth Objects

QUOTES API (Simulated):
- This activity uses predefined quotes
- Production version could use: https://quotable.io/
- No authentication required
- Returns random inspirational quotes

========================================================================================
SUCCESS CRITERIA FOR COMPLETION:
========================================================================================

✅ ALL 5 TODOs COMPLETED
✅ All four widget types load and display correctly
✅ Configuration panel works for all widgets
✅ Pokemon widget fetches real data from PokeAPI
✅ Auto-refresh toggles on/off properly
✅ Dashboard displays multiple widgets in a grid
✅ Remove widget functionality works
✅ Export dashboard creates valid JSON file
✅ No console errors during normal operation
✅ Code is well-commented with your own notes

========================================================================================
DEBUGGING CHECKLIST (If Something Goes Wrong):
========================================================================================

❌ Widget won't load:
   → Check browser console for errors
   → Verify widget template exists in HTML
   → Check that loadWidget() is called correctly

❌ API fetch fails:
   → Check internet connection
   → Verify API endpoint URL is correct
   → Look for CORS errors in console
   → Test API URL directly in browser

❌ Configuration not working:
   → Verify configControls element exists
   → Check that input IDs match what applyConfig() expects
   → Use console.log to debug switch statement

❌ Dashboard not rendering:
   → Check dashboardWidgets array length
   → Verify renderDashboard() is called after adding widgets
   → Inspect HTML to see if grid element exists

❌ Auto-refresh not stopping:
   → Check that clearInterval() is called with correct ID
   → Verify interval is removed from autoRefreshIntervals Map
   → Test with console.log to track interval lifecycle

========================================================================================
FINAL TIPS:
========================================================================================

📚 READ THE CODE FIRST
   Before making changes, read through the entire file to understand the structure

🧪 TEST INCREMENTALLY
   Complete one TODO, test it thoroughly, then move to the next

💬 USE CONSOLE.LOG LIBERALLY
   Add console.log statements to understand data flow

🔍 INSPECT THE DOM
   Use browser DevTools to inspect generated HTML

📖 REFERENCE THE DOCS
   Check MDN Web Docs when you encounter unfamiliar concepts

🤝 ASK FOR HELP
   If stuck for more than 15 minutes, ask your instructor

🎉 CELEBRATE PROGRESS
   Each working TODO is an achievement - you're building something complex!

========================================================================================
HAVE FUN BUILDING YOUR WIDGET DASHBOARD!
========================================================================================
*/