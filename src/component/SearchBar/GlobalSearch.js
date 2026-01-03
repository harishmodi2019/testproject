import{ useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./GlobalSearch.module.css";
import { SearchContext } from "../../context/SearchContext";
import { MdTimeline } from "react-icons/md";
import NoResults from "./NoResults";
import {BiSolidArrowFromBottom } from "react-icons/bi";
import Header from "../Header";
import Footer from "../Footer";

/**
 * Performs a fuzzy match between the query and the given text.
 * It checks if all words in the query exist in the text, regardless of their order.
 *
 * @param {string} query - The search query string containing keywords.
 * @param {string} text - The text to be searched against.
 * @returns {boolean} - Returns true if all query words are found in the text, otherwise false.
 */

const fuzzyMatch = (query, text) => {
  if (!query || !text) return false;

  const words = query.trim().split(/\s+/);
  const regex = new RegExp(words.map((word) => `(${word})`).join("|"), "i");

  return regex.test(text);
};

/**
 * Highlights the matching text within a given string based on the search query.
 * If the text or query is empty, it returns the original text or an empty string.
 *
 * @function highlightText
 * @param {string} text - The input text in which to highlight the query.
 * @param {string} query - The search query to highlight within the text.
 * @returns {string} The text with the query highlighted or the original text if no match is found.
 */

const highlightText = (text, query) => {
  if (!text) return "";
  if (!query) return text;

  const regex = new RegExp(`(${query})`, "gi");
  return text.split(regex).map((part, index) =>
    regex.test(part) ? (
      <span key={index} className={styles.highlight}>
        {part}
      </span>
    ) : (
      part
    )
  );
};

/**
 * GlobalSearch component handles search functionality within the application.
 * It retrieves the search query from context, manages search results, and loading state.
 *
 * @component
 * @function GlobalSearch
 * @returns {JSX.Element} The rendered GlobalSearch component.
 */

const GlobalSearch = () => {
  const { query } = useContext(SearchContext);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [mediumFilter, setMediumFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState(null);
  const [editionFilter, setEditionFilter] = useState(null);
  const [trendingSearches, setTrendingSearches] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    /**
 * Fetches trending search queries from the API.
 * This function makes an asynchronous HTTP request to retrieve popular search terms.
 */
    const fetchTrendingSearches = async () => {
      try {
        const response = await fetch(
          'https://auth.ssccglpinnacle.com/api/trending-searches'
        );
        const data = await response.json();
        setTrendingSearches(data.map((item) => item.query));
      } catch (error) {
        console.error("Error fetching trending searches:", error);
      }
    };

    fetchTrendingSearches();
  }, []);

  useEffect(() => {

    /**
 * Fetches search results based on the query input.
 * If the query is empty, it clears the results.
 */

    const fetchResults = async () => {
      if (!query) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `https://auth.ssccglpinnacle.com/api/search?query=${encodeURIComponent(
            query
          )}&category=${categoryFilter}&subject=${subjectFilter}&medium=${mediumFilter}&rating=${
            ratingFilter || ""
          }&edition=${editionFilter || ""}`
        );
        const data = await response.json();

        // Match specific search type based on query
        const searchType = query.match(/(video|book|ebook|testpass|typing)/i)?.[0]?.toLowerCase();
        const filteredResults = data.filter((item) => {
          const matchesQuery = fuzzyMatch(query, item.title || item.courseTitle);
          const matchesType = !searchType || item.type === searchType;
          return matchesQuery && matchesType;
        });

        setResults(filteredResults);
      } catch (error) {
        console.error("Error fetching search results:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [
    query,
    categoryFilter,
    subjectFilter,
    mediumFilter,
    ratingFilter,
    editionFilter,
  ]);

  /**
 * Handles changes in filter selection based on type.
 * Updates the appropriate state based on the filter type provided..
 */

  const handleFilterChange = (type, value) => {
    if (type === "category") setCategoryFilter(value);
    if (type === "subject") setSubjectFilter(value);
    if (type === "medium") setMediumFilter(value);
    if (type === "rating") setRatingFilter(value);
    if (type === "edition") setEditionFilter(value);
  };

  /**
 * Smoothly scrolls the page to the top.
 * This function is used for navigation enhancements, ensuring
 * a better user experience by smoothly scrolling to the top of the page.
 */

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
 * Navigates to the details page based on the given type and identifiers.
 * This function opens a new tab with the corresponding URL based on the item type,
 * such as books or eBooks.
 */
  const navigateToDetails = (type, id, permalink, SEOPermalink, slug) => {
    if (type === "book") {
      window.open(`https://ssccglpinnacle.com/books${permalink}`, "_blank");
    } else if (type === "ebook") {
      window.open(`https://ssccglpinnacle.com/ebooks${permalink}`, "_blank"); 
    } else if (type === "video") {
      window.open(`https://ssccglpinnacle.com/videos/${SEOPermalink}`, "_blank");
    } else if (type === "testpass") {
      window.open(`https://testportal.ssccglpinnacle.com/buy/${slug}`, "_blank");
    } else if (type === "typing") {
      window.open("https://ssccglpinnacle.com/typing", "_blank"); 
    } else {
      console.warn(`Unhandled type: ${type}`);
    }
  };

  /**
 * Renders a card component based on the given item data.
 * This function assigns specific styles based on the item type and prepares
 * a card UI for display.
 */

  const renderCard = (item) => {
    const tagColorClass = {
      testpass: styles.testPassTag,
      book: styles.bookTag,
      video: styles.videoTag,
      ebook: styles.ebookTag,
      typing: styles.typingTag,
    };
    const tag =
      item.type === "testpass"
        ? "Test Pass"
        : item.type === "book"
        ? "Book"
        : item.type === "video"
        ? "Video"
        : item.type === "ebook"
        ? "E-book"
        : "Typing";

    return (
      <div
        key={item._id}
        className={styles.globalSearchCard}
        onClick={() =>
          navigateToDetails(
            item.type,
            item._id,
            item.permalink,
            item.SEOPermalink,
            item.slug
          )
        }
      >
        <div
          className={`${styles.globalSearchTag} ${tagColorClass[item.type]}`}
        >
          {tag}
        </div>
        <img
          src={item.image1 || item.image || item.englishCoverImage}
          alt={item.title || item.courseTitle}
          className={styles.globalSearchCardImage}
        />
        <h4 className={styles.globalSearchCardTitle}>
          {highlightText(item.title || item.courseTitle, query)}
        </h4>
        <button
          className={styles.showMoreButton}
          onClick={(e) => {
            e.stopPropagation();
            navigateToDetails(
              item.type,
              item._id,
              item.permalink,
              item.SEOPermalink,
              item.slug
            );
          }}
        >
          Show More
        </button>
      </div>
    );
  };

  const orderedResults = [
    ...results.filter((item) => item.type === "testpass"),
    ...results.filter((item) => item.type === "book"),
    ...results.filter((item) => item.type === "video"),
    ...results.filter((item) => item.type === "ebook"),
    ...results.filter((item) => item.type === "typing"),
  ];

  return (
    <>
      <Header />
      <div className={styles.globalSearchContainer}>
        <div className={styles.globalSearchSidebar}>
          <h3>Trending Searches</h3>
          <ul>
            {trendingSearches.map((search, index) => (
              <div className={styles.trandingSearchDiv} key={index}>
                <MdTimeline />
                <div
                  className={styles.trandingSearchitem}
                  onClick={() => setCategoryFilter(search)}
                >
                  {search}
                </div>
              </div>
            ))}
          </ul>

          <h3>Category</h3>
          <ul>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "all"}
                onChange={() => handleFilterChange("category", "all")}
              />
              <label> All</label>
            </li>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "testpass"}
                onChange={() => handleFilterChange("category", "testpass")}
              />
              <label> Test Pass</label>
            </li>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "book"}
                onChange={() => handleFilterChange("category", "book")}
              />
              <label> Books</label>
            </li>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "video"}
                onChange={() => handleFilterChange("category", "video")}
              />
              <label> Videos</label>
            </li>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "ebook"}
                onChange={() => handleFilterChange("category", "ebook")}
              />
              <label> E-books</label>
            </li>
            <li>
              <input
                type="radio"
                name="category"
                checked={categoryFilter === "typing"}
                onChange={() => handleFilterChange("category", "typing")}
              />
              <label> Typing</label>
            </li>
          </ul>
        </div>

        <div className={styles.globalSearchMain}>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <>
              <h4>
                {orderedResults.length > 0
                  ? `We found ${orderedResults.length} result${
                      orderedResults.length > 1 ? "s" : ""
                    } for "${query}".`
                  : `No results found for "${query}".`}
              </h4>
              {orderedResults.length > 0 ? (
                <div className={styles.globalSearchCardContainer}>
                  {orderedResults.map((item) => renderCard(item))}
                </div>
              ) : (
                <NoResults query={query} />
              )}
            </>
          )}
        </div>
      </div>
      <div className={styles.scrollToTopContainer}>
        <button onClick={scrollToTop} className={styles.scrollToTop}>
          <BiSolidArrowFromBottom size={25} />
        </button>
      </div>
      <Footer />
    </>
  );
};

export default GlobalSearch;