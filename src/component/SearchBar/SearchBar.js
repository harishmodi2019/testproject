import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaMicrophone } from "react-icons/fa";
import { SearchContext } from "../../context/SearchContext";
import styles from "./SearchBar.module.css";

function SearchBar() {
  const { query, setQuery } = useContext(SearchContext);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [placeholder, setPlaceholder] = useState("");
  const navigate = useNavigate();

  const placeholderTexts = [
    "Search For Books",
    "Search For Ebooks",
    "Search For Video Courses",
    "Search For Test Passes",
  ];

  useEffect(() => {
    let currentIndex = 0;
    let charIndex = 0;
    let typingDirection = 1; // 1 for typing, -1 for deleting
    const typewriterInterval = setInterval(() => {
      const currentText = placeholderTexts[currentIndex];
      if (typingDirection === 1 && charIndex <= currentText.length) {
        setPlaceholder(currentText.slice(0, charIndex));
        charIndex++;
      } else if (typingDirection === -1 && charIndex >= 0) {
        setPlaceholder(currentText.slice(0, charIndex));
        charIndex--;
      }

      if (charIndex === currentText.length && typingDirection === 1) {
        typingDirection = -1; // Start deleting
      } else if (charIndex === 0 && typingDirection === -1) {
        typingDirection = 1; // Start typing next
        currentIndex = (currentIndex + 1) % placeholderTexts.length; // Move to next text
      }
    }, 150);

    return () => clearInterval(typewriterInterval);
  }, []);

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const response = await fetch(
        `https://auth.ssccglpinnacle.com/api/search-suggestions?query=${encodeURIComponent(
          query
        )}`
      );
      const data = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    fetchSuggestions(value);
    setShowSuggestions(true);
  };

  const handleSearch = () => {
    if (query.trim()) {
      navigate("/globalSearch");
    }
    setShowSuggestions(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const startListening = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition =
      window.webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.start();
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      fetchSuggestions(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  return (
    <div className={styles.searchBar}>
      <div className={styles.inputContainer}>
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onKeyDown={handleKeyPress} // Trigger search on Enter
          className={styles.input}
        />
        <button className={styles.iconButton} onClick={handleSearch}>
          <FaSearch />
        </button>
        <button
          className={`${styles.iconButton} ${isListening ? styles.listening : ""}`}
          onClick={startListening}
        >
          <FaMicrophone />
        </button>
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className={styles.suggestionItem}
              onClick={() => handleSearch()}
            >
              {suggestion.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;


// import React, { useState, useEffect, useContext } from "react";
// import { useNavigate } from "react-router-dom";
// import { FaSearch, FaMicrophone } from "react-icons/fa";
// import { SearchContext } from "../../context/SearchContext";
// import styles from "./SearchBar.module.css";

// function SearchBar() {
//   const { query, setQuery } = useContext(SearchContext);
//   const [suggestions, setSuggestions] = useState([]);
//   const [showSuggestions, setShowSuggestions] = useState(false);
//   const [isListening, setIsListening] = useState(false);
//   const [placeholder, setPlaceholder] = useState("");
//   const navigate = useNavigate();

//   const placeholderTexts = [
//     "Search For Books",
//     "Search For Ebooks",
//     "Search For Video Courses",
//     "Search For Test Passes",
//   ];

//   useEffect(() => {
//     let currentIndex = 0;
//     let charIndex = 0;
//     let typingDirection = 1; // 1 for typing, -1 for deleting
//     const typewriterInterval = setInterval(() => {
//       const currentText = placeholderTexts[currentIndex];
//       if (typingDirection === 1 && charIndex <= currentText.length) {
//         setPlaceholder(currentText.slice(0, charIndex));
//         charIndex++;
//       } else if (typingDirection === -1 && charIndex >= 0) {
//         setPlaceholder(currentText.slice(0, charIndex));
//         charIndex--;
//       }

//       if (charIndex === currentText.length && typingDirection === 1) {
//         typingDirection = -1; // Start deleting
//       } else if (charIndex === 0 && typingDirection === -1) {
//         typingDirection = 1; // Start typing next
//         currentIndex = (currentIndex + 1) % placeholderTexts.length; // Move to next text
//       }
//     }, 150);

//     return () => clearInterval(typewriterInterval);
//   }, []);

//   const fetchSuggestions = async (query) => {
//     if (!query.trim()) {
//       setSuggestions([]);
//       return;
//     }
//     try {
//       const response = await fetch(
//         `https://auth.ssccglpinnacle.com/api/search-suggestions?query=${encodeURIComponent(
//           query
//         )}`
//       );
//       const data = await response.json();
//       setSuggestions(data);
//     } catch (error) {
//       console.error("Error fetching suggestions:", error);
//     }
//   };

//   const handleInputChange = (e) => {
//     const value = e.target.value;
//     setQuery(value);
//     fetchSuggestions(value);
//     setShowSuggestions(true);
//   };

//   const handleSuggestionClick = (suggestion) => {
//     setQuery(suggestion.title);
//     setShowSuggestions(false);
//     navigate("/globalSearch");
//   };

//   const handleSearchIconClick = () => {
//     if (query.trim()) {
//       navigate("/globalSearch");
//     }
//     setShowSuggestions(false);
//   };

//   const startListening = () => {
//     if (!("webkitSpeechRecognition" in window)) {
//       alert("Speech recognition is not supported in this browser.");
//       return;
//     }

//     const SpeechRecognition =
//       window.webkitSpeechRecognition || window.SpeechRecognition;
//     const recognition = new SpeechRecognition();
//     recognition.lang = "en-US";
//     recognition.interimResults = false;

//     recognition.start();
//     setIsListening(true);

//     recognition.onresult = (event) => {
//       const transcript = event.results[0][0].transcript;
//       setQuery(transcript);
//       fetchSuggestions(transcript);
//       setIsListening(false);
//     };

//     recognition.onerror = () => {
//       setIsListening(false);
//     };

//     recognition.onend = () => {
//       setIsListening(false);
//     };
//   };

//   return (
//     <div className={styles.searchBar}>
//       <div className={styles.inputContainer}>
//         <input
//           type="text"
//           placeholder={placeholder}
//           value={query}
//           onChange={handleInputChange}
//           onFocus={() => setShowSuggestions(true)}
//           onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
//           className={styles.input}
//         />
//         <button className={styles.iconButton} onClick={handleSearchIconClick}>
//           <FaSearch />
//         </button>
//         <button
//           className={`${styles.iconButton} ${isListening ? styles.listening : ""}`}
//           onClick={startListening}
//         >
//           <FaMicrophone />
//         </button>
//       </div>
//       {showSuggestions && suggestions.length > 0 && (
//         <ul className={styles.suggestions}>
//           {suggestions.map((suggestion, index) => (
//             <li
//               key={index}
//               className={styles.suggestionItem}
//               onClick={() => handleSuggestionClick(suggestion)}
//             >
//               {suggestion.title}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }

// export default SearchBar;
