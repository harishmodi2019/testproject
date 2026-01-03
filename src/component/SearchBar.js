import React from 'react'
import "./SearchBar.css";
import { FaSearch } from "react-icons/fa";


function SearchBar() {

    return (
        <div className='container11'>
            <div className='input-wrap-5'>

               <input
                    type="text"
                    name="product-search"
                    id="product-search-5"
                    placeholder="Search for products..."
                />
                <div className='searchicon-home'>
                 < FaSearch className = "serch-icon" color="white" fontSize="1.2em" opacity="1em" background="#008B8B" /> </div> {/* <i
                    className="fas fa-times"
                ></i> */}
            </div>
        </div>
    );
}

export default SearchBar;