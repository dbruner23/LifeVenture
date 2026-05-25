import React, { useState, useEffect } from "react";
import "./Explore.css";
import { UilSearch, UilLocationPoint, UilNavigator, UilCompass } from "@iconscout/react-unicons";
import Post from "../../components/Post/Post.jsx";
import LogoSearch from "../../components/LogoSearch/LogoSearch.jsx";
import { searchPostsByLocation, getNearbyPosts } from "../../api/PostRequest.js";
import { useSearchParams } from "react-router-dom";

const Explore = () => {
    const [searchParams] = useSearchParams();
    const [query, setQuery] = useState(searchParams.get("q") || "");
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [activeLocation, setActiveLocation] = useState(null);
    const [error, setError] = useState("");

    // Auto-search if a query comes in from the URL
    useEffect(() => {
        const q = searchParams.get("q");
        if (q) {
            setQuery(q);
            searchPostsByLocation(q).then(({ data }) => {
                setPosts(data);
                setActiveLocation(q);
                setSearched(true);
            }).catch(() => setError("Search failed."));
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSearch = async (e) => {
        e?.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        setError("");
        try {
            const { data } = await searchPostsByLocation(query.trim());
            setPosts(data);
            setActiveLocation(query.trim());
            setSearched(true);
        } catch {
            setError("Failed to search. Please try again.");
        }
        setLoading(false);
    };

    const handleNearMe = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            return;
        }
        setLoading(true);
        setError("");
        navigator.geolocation.getCurrentPosition(
            async ({ coords: { latitude: lat, longitude: lng } }) => {
                try {
                    const { data } = await getNearbyPosts(lat, lng, 50);
                    setPosts(data);
                    setActiveLocation("Near Me");
                    setSearched(true);
                    setQuery("Near Me");
                } catch {
                    setError("Failed to load nearby posts.");
                }
                setLoading(false);
            },
            () => {
                setError("Location access denied. Please allow location access and try again.");
                setLoading(false);
            }
        );
    };

    return (
        <div className="Explore">
            <div className="explore-nav">
                <LogoSearch />
            </div>

            <div className="explore-hero">
                <UilCompass size={36} className="explore-icon" />
                <h1>Explore Adventures</h1>
                <p>Find amazing experiences near any place in the world</p>

                <form className="explore-search-bar" onSubmit={handleSearch}>
                    <div className="explore-input-wrap">
                        <UilLocationPoint size={18} className="explore-input-icon" />
                        <input
                            type="text"
                            placeholder="Search by city, country, or landmark..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="button explore-search-btn">
                        <UilSearch size={16} />
                        Search
                    </button>
                    <button
                        type="button"
                        className="button explore-near-btn"
                        onClick={handleNearMe}
                        disabled={loading}
                    >
                        <UilNavigator size={16} />
                        Near Me
                    </button>
                </form>
            </div>

            <div className="explore-results">
                {loading && (
                    <div className="explore-loading">
                        <div className="explore-spinner" />
                        <span>Finding adventures...</span>
                    </div>
                )}

                {error && <div className="explore-error">{error}</div>}

                {searched && !loading && (
                    <div className="explore-results-header">
                        <h2>
                            {posts.length > 0
                                ? `${posts.length} adventure${posts.length !== 1 ? "s" : ""} in "${activeLocation}"`
                                : `No adventures found in "${activeLocation}"`}
                        </h2>
                        {posts.length === 0 && (
                            <p className="explore-empty-msg">
                                Be the first to share an adventure here! Head back home and create a post with this location tagged.
                            </p>
                        )}
                    </div>
                )}

                {!searched && !loading && (
                    <div className="explore-suggestions">
                        <h3>Popular destinations</h3>
                        <div className="explore-tags">
                            {["New Zealand", "Patagonia", "Nepal", "Iceland", "Banff", "Yosemite", "Dolomites", "Queenstown"].map(
                                (place) => (
                                    <button
                                        key={place}
                                        className="explore-tag-btn"
                                        onClick={() => {
                                            setQuery(place);
                                            searchPostsByLocation(place).then(({ data }) => {
                                                setPosts(data);
                                                setActiveLocation(place);
                                                setSearched(true);
                                            });
                                        }}
                                    >
                                        <UilLocationPoint size={12} />
                                        {place}
                                    </button>
                                )
                            )}
                        </div>
                    </div>
                )}

                {posts.length > 0 && !loading && (
                    <div className="explore-posts-grid">
                        {posts.map((post) => (
                            <Post key={post._id} data={post} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Explore;
