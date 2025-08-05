function getCurrentTime() {
    const date = new Date()
    document.getElementById("time").textContent = date.toLocaleTimeString("en-us", { timeStyle: "short" })
}
getCurrentTime()
setInterval(getCurrentTime, 1000)

// --- Helper functions for localStorage ---
function saveToLocalStorage(key, value) {
    localStorage.setItem(key, JSON.stringify({ value, timestamp: Date.now() }))
}

function getFromLocalStorage(key, maxAgeMs = 3600000) {
    const item = localStorage.getItem(key)
    if (!item) return null
    try {
        const { value, timestamp } = JSON.parse(item)
        if (Date.now() - timestamp > maxAgeMs) {
            localStorage.removeItem(key)
            return null
        }
        return value
    } catch {
        localStorage.removeItem(key)
        return null
    }
}

// --- Fetch Image as Base64 ---
async function fetchImageAsBase64(url) {
    const res = await fetch(url)
    if (!res.ok) throw Error("Image fetch failed")
    const blob = await res.blob()
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(blob)
    })
}

// --- Verse ---
async function updateVerse() {
    let verseData = getFromLocalStorage("verse", Infinity)
    try {
        const res = await fetch('https://beta.ourmanna.com/api/v1/get?format=json&order=random')
        if (!res.ok) throw Error("Verse not available")
        const data = await res.json()
        verseData = {
            text: data.verse.details.text,
            reference: `${data.verse.details.reference} (${data.verse.details.version})`
        }
        saveToLocalStorage("verse", verseData)
    } catch(err) {
        console.error(err)
        if (!verseData) {
            verseData = {
                text: "Be ye therefore wise as serpents, and harmless as doves.",
                reference: "Matt.10:16 (KJV)"
            }
        }
    }
    document.getElementById("verse").innerHTML = `
        <p class="verse">${verseData.text}</p>
        <p class="ref"><em>${verseData.reference}</em></p>
    `
}
updateVerse()

// --- Unsplash background ---
async function updateBackground() {
    let bgData = getFromLocalStorage("background", Infinity)
    try {
        const res = await fetch("https://apis.scrimba.com/unsplash/photos/random?orientation=landscape&query=nature")
        if (!res.ok) throw Error("Background not available")
        const data = await res.json()
        const imageBase64 = await fetchImageAsBase64(data.urls.regular)
        bgData = {
            image: data.urls.regular,
            imageBase64,
            location: data.location.name,
            user: data.user.name
        }
        saveToLocalStorage("background", bgData)
    } catch (err) {
        console.error(err)
        if (!bgData) {
            bgData = {
                imageBase64: "images/default-background.jpeg" || "https://i.postimg.cc/T16m9hkq/default-background.jpg",
                location: "",
                user: "Dodi Achmad"
            }
        }
    }
    document.body.style.backgroundImage = `url(${bgData.imageBase64})`
    document.getElementById("location").textContent = bgData.location ? `Location: ${bgData.location}` : ""
    document.getElementById("author").textContent = `By: ${bgData.user}`
}
updateBackground()

// --- Weather ---
function updateWeather() {
    navigator.geolocation.getCurrentPosition(async position => {
        let weatherData = getFromLocalStorage("weather")
        try {
            const res = await fetch(`https://apis.scrimba.com/openweathermap/data/2.5/weather?lat=${position.coords.latitude}&lon=${position.coords.longitude}&units=metric`)
            if (!res.ok) throw Error("Weather not available")
            const data = await res.json()
            const iconBase64 = await fetchImageAsBase64(`http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`)
            weatherData = {
                name: data.name,
                temp: Math.round(data.main.temp) + "º",
                icon: data.weather[0].icon,
                iconBase64
            }
            saveToLocalStorage("weather", weatherData)
        } catch (err) {
            console.error(err)
            if (!weatherData) {
                weatherData = {
                    name: "Weather",
                    temp: "",
                    iconBase64: "images/default-weather-icon.png" || "https://i.postimg.cc/26DF3sk9/default-weather-icon.png"
                }
            }
        }
        if (weatherData) {
            document.getElementById("weather").innerHTML = `
                <img src="${weatherData.iconBase64}" alt="Weather icon" />
                <p class="weather-temp">${weatherData.temp}</p>
                <p class="weather-city">${weatherData.name}</p>
            `
        }
    })
}
updateWeather()
setInterval(updateWeather, 180000)

// --- Dogecoin ---
async function updateDogeCoinData() {
    let dogeData = getFromLocalStorage("dogecoin")
    try {
        const res = await fetch("https://api.coingecko.com/api/v3/coins/dogecoin")
        if (!res.ok) throw Error("Dogecoin not available")
        const data = await res.json()
        const iconBase64 = await fetchImageAsBase64(data.image.large)
        dogeData = {
            name: data.name,
            image: data.image.large,
            iconBase64,
            current_price_usd: data.market_data.current_price.usd,
            high_24h_usd: data.market_data.high_24h.usd,
            low_24h_usd: data.market_data.low_24h.usd
        }
        saveToLocalStorage("dogecoin", dogeData)
    } catch (err) {
        console.error(err)
        if (!dogeData) {
            dogeData = {
                name: "Dogecoin",
                iconBase64: "images/default-dogecoin-icon.png" || "https://i.postimg.cc/R0BxV0Hk/default-dogecoin-icon.png"
            }
        }
    }
    if (dogeData) {
        document.getElementById("crypto").innerHTML = `
            <div id="crypto-top">
                <img src="${dogeData.iconBase64}" alt="${dogeData.name} logo" />
                <span>${dogeData.name}</span>
            </div>
            <p>${dogeData.current_price_usd ? `🎯: $${dogeData.current_price_usd}` : ""}</p>
            <p>${dogeData.high_24h_usd ? `👆: $${dogeData.high_24h_usd}` : ""}</p>
            <p>${dogeData.low_24h_usd ? `👇: $${dogeData.low_24h_usd}` : ""}</p>
        `
    }
}
updateDogeCoinData()
setInterval(updateDogeCoinData, 180000)