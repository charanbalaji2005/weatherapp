// The search box with city suggestions, and the "My location" button.
// Uses findPlaces, getRegion, loadCity and loadPlace from script.js.

const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const suggestionList = document.querySelector("#suggestions");
const locationButton = document.querySelector("#location-button");

const TYPING_PAUSE = 250; // milliseconds to wait before asking for suggestions

let suggestions = [];
let activeIndex = -1;
let typingTimer;

function closeSuggestions() {
  clearTimeout(typingTimer);
  suggestions = [];
  activeIndex = -1;
  suggestionList.hidden = true;
  cityInput.setAttribute("aria-expanded", "false");
  cityInput.removeAttribute("aria-activedescendant");
}

function setActive(index) {
  activeIndex = index;
  [...suggestionList.children].forEach((item, i) => {
    item.setAttribute("aria-selected", i === index);
  });
  if (index === -1) {
    cityInput.removeAttribute("aria-activedescendant");
  } else {
    cityInput.setAttribute("aria-activedescendant", `suggestion-${index}`);
  }
}

function finishSearch() {
  closeSuggestions();
  cityInput.value = "";
}

function choose(place) {
  finishSearch();
  loadPlace(place);
}

function showSuggestions(places) {
  if (places.length === 0) {
    closeSuggestions();
    return;
  }

  suggestions = places;
  const items = places.map((place, index) => {
    const item = document.createElement("li");
    item.id = `suggestion-${index}`;
    item.className = "suggestion";
    item.setAttribute("role", "option");

    const name = document.createElement("span");
    name.textContent = place.name;
    const region = document.createElement("span");
    region.className = "suggestion-region";
    region.textContent = getRegion(place);
    item.append(name, " ", region);

    // Stops the input losing focus, which would close the list before the click.
    item.addEventListener("mousedown", (event) => event.preventDefault());
    item.addEventListener("click", () => choose(place));
    return item;
  });

  suggestionList.replaceChildren(...items);
  suggestionList.hidden = false;
  cityInput.setAttribute("aria-expanded", "true");
  setActive(-1);
}

cityInput.addEventListener("input", () => {
  clearTimeout(typingTimer);
  const text = cityInput.value.trim();
  if (text.length < 2) {
    closeSuggestions();
    return;
  }

  typingTimer = setTimeout(async () => {
    try {
      const places = await findPlaces(text, 5);
      // Ignore the answer if the text changed or the box was left while waiting.
      if (cityInput.value.trim() === text && document.activeElement === cityInput) {
        showSuggestions(places);
      }
    } catch {
      closeSuggestions(); // Searching with the button still works and shows an error.
    }
  }, TYPING_PAUSE);
});

cityInput.addEventListener("keydown", (event) => {
  if (suggestionList.hidden) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActive((activeIndex + 1) % suggestions.length);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActive(activeIndex <= 0 ? suggestions.length - 1 : activeIndex - 1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    closeSuggestions();
  }
});

cityInput.addEventListener("blur", closeSuggestions);

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (activeIndex >= 0) {
    choose(suggestions[activeIndex]);
    return;
  }
  const name = cityInput.value.trim();
  if (!name) return;
  finishSearch();
  loadCity(name);
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    searchMessage.textContent = "This browser can't share your location. Search for your city instead.";
    return;
  }

  searchMessage.textContent = "Finding your location…";
  // If another city is chosen while waiting, it wins.
  const searchBefore = latestSearch;

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (searchBefore !== latestSearch) return;
      loadPlace({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
    },
    (error) => {
      if (searchBefore !== latestSearch) return;
      searchMessage.textContent =
        error.code === error.PERMISSION_DENIED
          ? "Location access is turned off. Allow it in your browser, or search for your city."
          : "Couldn't find your location. Search for your city instead.";
    },
    { timeout: 10000, maximumAge: 300000 }
  );
});
