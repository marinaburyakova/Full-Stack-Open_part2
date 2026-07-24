import { useState, useEffect } from 'react'
import axios from 'axios'

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)
  const api_key = import.meta.env.VITE_SOME_KEY // Ключ из .env файла

  useEffect(() => {
    if (!capital) return

    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?q=${capital}&units=metric&appid=${api_key}`)
      .then(response => {
        setWeather(response.data)
      })
      .catch(error => console.error('Error fetching weather:', error))
  }, [capital, api_key])

  if (!weather) return <p>Loading weather...</p>

  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp.toFixed(1)} Celsius</p>
      
      <img 
        src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} 
        alt={weather.weather[0].description} 
      />
      
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

const CountryDetail = ({ country }) => {
  const capital = country.capital ? country.capital[0] : null
  
  const languages = country.languages ? Object.values(country.languages) : []

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>capital {capital || 'No capital'}</p>
      <p>area {country.area}</p>

      <h3>languages:</h3>
      <ul>
        {languages.map(lang => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img 
        src={country.flags.png} 
        alt={`Flag of ${country.name.common}`} 
        style={{ width: '150px', border: '1px solid #ccc', marginBottom: '20px' }} 
      />

      {capital && <Weather capital={capital} />}
    </div>
  )
}

const App = () => {
  const [query, setQuery] = useState('')
  const [allCountries, setAllCountries] = useState([])

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setAllCountries(response.data)
      })
      .catch(error => console.error('Error fetching countries:', error))
  }, [])

  const handleQueryChange = (event) => setQuery(event.target.value)
  const handleShowCountry = (countryName) => setQuery(countryName)

  const matchedCountries = allCountries.filter(country =>
    country.name.common.toLowerCase().includes(query.toLowerCase())
  )

  const renderResults = () => {
    if (query === '') return null
    if (matchedCountries.length > 10) return <p>Too many matches, specify another filter</p>

    if (matchedCountries.length > 1) {
      return (
        <div>
          {matchedCountries.map(country => (
            <p key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => handleShowCountry(country.name.common)}>show</button>
            </p>
          ))}
        </div>
      )
    }

    if (matchedCountries.length === 1) {
      return <CountryDetail country={matchedCountries[0]} />
    }

    return <p>No matches found</p>
  }

  return (
    <div style={{ padding: '20px' }}>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      <div>{renderResults()}</div>
    </div>
  )
}

export default App
