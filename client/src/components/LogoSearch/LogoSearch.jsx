import React, { useState } from "react";
import Logo from "../../img/LifeVenture-logo-no-text.png";
import { UilSearch } from "@iconscout/react-unicons";
import { UilCompass } from "@iconscout/react-unicons";
import "./LogoSearch.css";
import { Link, useNavigate } from "react-router-dom";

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
      <Link to="/home">
        <img src={Logo} alt="LifeVenture" />
      </Link>
      <form className="Search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search places..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="s-icon">
          <UilSearch />
        </button>
      </form>
      <Link to="/explore" className="exploreNavBtn" title="Explore Adventures">
        <UilCompass />
        <span>Explore</span>
      </Link>
    </div>
  );
};

export default LogoSearch;
