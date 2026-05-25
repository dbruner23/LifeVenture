import React, { useState } from "react";
import Logo from "../../img/LifeVenture-logo-no-text.png";
import { UilSearch, UilCompass } from "@iconscout/react-unicons";
import { useNavigate } from "react-router-dom";
import "./LogoSearch.css";

const LogoSearch = () => {
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (query.trim()) {
            navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
        } else {
            navigate("/explore");
        }
    };

    return (
        <div className="LogoSearch">
            <img src={Logo} alt="LifeVenture" />
            <form className="Search" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Search by location..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" className="s-icon" aria-label="Search">
                    <UilSearch />
                </button>
            </form>
            <button
                className="explore-nav-btn"
                onClick={() => navigate("/explore")}
                title="Explore adventures"
            >
                <UilCompass size={22} />
                <span>Explore</span>
            </button>
        </div>
    );
};

export default LogoSearch;
