import React, { useState, useRef, useEffect, useCallback } from "react";
import "./Explore.css";
import { Wrapper } from "@googlemaps/react-wrapper";
import { UilSearch } from "@iconscout/react-unicons";
import { UilMapMarker } from "@iconscout/react-unicons";
import { UilTimes } from "@iconscout/react-unicons";
import { searchPostsByLocation } from "../../api/PostRequest.js";
import { getUser } from "../../api/UserRequest.js";
import { Link, useSearchParams } from "react-router-dom";
import LogoSearch from "../../components/LogoSearch/LogoSearch.jsx";

const S3_BASE = `https://${process.env.REACT_APP_BUCKET_NAME}.s3-${process.env.REACT_APP_BUCKET_REGION}.amazonaws.com/`;

function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

const ExploreMap = ({ posts, selectedLocation, onMapReady }) => {
    const mapRef = useRef();
    const mapInstanceRef = useRef();
    const markersRef = useRef([]);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        const map = new window.google.maps.Map(mapRef.current, {
            center: selectedLocation
                ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
                : { lat: 20, lng: 0 },
            zoom: selectedLocation ? 12 : 2,
            mapTypeControl: false,
            streetViewControl: false,
        });
        mapInstanceRef.current = map;
        if (onMapReady) onMapReady(map);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        posts.forEach((post) => {
            if (!post.location?.lat || !post.location?.lng) return;

            const marker = new window.google.maps.Marker({
                position: { lat: post.location.lat, lng: post.location.lng },
                map,
                title: post.location.name,
            });
            markersRef.current.push(marker);
        });

        if (selectedLocation) {
            map.panTo({ lat: selectedLocation.lat, lng: selectedLocation.lng });
            map.setZoom(12);
        }
    }, [posts, selectedLocation]);

    return <div ref={mapRef} className="exploreMap" />;
};

const LocationSearch = ({ onLocationSelect, onTextSearch }) => {
    const inputRef = useRef();

    useEffect(() => {
        if (!window.google?.maps?.places) return;

        const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
            fields: ["place_id", "geometry", "name", "formatted_address"],
        });

        autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;
            onLocationSelect({
                name: place.name,
                address: place.formatted_address,
                placeId: place.place_id,
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            });
        });
    }, [onLocationSelect]);

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            onTextSearch(e.target.value);
        }
    };

    return (
        <input
            ref={inputRef}
            type="text"
            placeholder="Search by place — find adventures near you..."
            className="exploreSearchInput"
            onKeyDown={handleKeyDown}
        />
    );
};

const PostCard = ({ post }) => {
    const [author, setAuthor] = useState(null);
    const allImages = post.images?.length > 0 ? post.images : (post.image ? [post.image] : []);

    useEffect(() => {
        let mounted = true;
        getUser(post.userId)
            .then(({ data }) => { if (mounted) setAuthor(data); })
            .catch(() => {});
        return () => { mounted = false; };
    }, [post.userId]);

    return (
        <div className="explorePostCard">
            {allImages.length > 0 && (
                <img
                    src={S3_BASE + allImages[0]}
                    alt=""
                    className="explorePostImage"
                />
            )}
            <div className="explorePostBody">
                <Link to={`/profile/${post.userId}`} className="explorePostAuthor">
                    <img
                        src={author?.profilePicture ? S3_BASE + author.profilePicture : S3_BASE + "Defaults/default-user.png"}
                        alt=""
                    />
                    <div>
                        <span>{author ? `${author.firstname} ${author.lastname}` : " "}</span>
                        <span className="explorePostTime">{timeAgo(post.createdAt)}</span>
                    </div>
                </Link>
                {post.location?.name && (
                    <div className="explorePostLocation">
                        <UilMapMarker size="13" />
                        {post.location.name}
                    </div>
                )}
                {post.desc && <p className="explorePostDesc">{post.desc}</p>}
                <div className="explorePostMeta">
                    <span>{post.likes.length} likes</span>
                </div>
            </div>
        </div>
    );
};

const Explore = () => {
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const mapsKey = process.env.REACT_APP_GOOGLE_MAPS_KEY;
    const [searchParams] = useSearchParams();

    const fetchPosts = useCallback(async (params) => {
        setLoading(true);
        try {
            const { data } = await searchPostsByLocation(params);
            setPosts(data);
            setSearched(true);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleLocationSelect = useCallback((loc) => {
        setSelectedLocation(loc);
        fetchPosts({ placeId: loc.placeId, lat: loc.lat, lng: loc.lng, radius: 10000 });
    }, [fetchPosts]);

    const handleTextSearch = useCallback((query) => {
        if (!query.trim()) return;
        setSelectedLocation(null);
        fetchPosts({ query });
    }, [fetchPosts]);

    useEffect(() => {
        const q = searchParams.get("q");
        if (q) handleTextSearch(q);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="Explore">
            <div className="exploreHeader">
                <LogoSearch />
            </div>

            <div className="exploreHero">
                <h1>Explore Adventures Near You</h1>
                <p>Find what people you follow have done at any place — get inspired before your next trip.</p>

                <div className="exploreSearchBar">
                    <div className="s-icon"><UilSearch /></div>
                    {mapsKey ? (
                        <Wrapper apiKey={mapsKey} libraries={["places"]}>
                            <LocationSearch
                                onLocationSelect={handleLocationSelect}
                                onTextSearch={handleTextSearch}
                            />
                        </Wrapper>
                    ) : (
                        <input
                            type="text"
                            placeholder="Search by place name..."
                            className="exploreSearchInput"
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleTextSearch(e.target.value);
                            }}
                        />
                    )}
                    {selectedLocation && (
                        <button
                            className="clearSearch"
                            onClick={() => { setSelectedLocation(null); setPosts([]); setSearched(false); }}
                        >
                            <UilTimes size="16" />
                        </button>
                    )}
                </div>

                {selectedLocation && (
                    <div className="selectedLocationBadge">
                        <UilMapMarker size="14" />
                        {selectedLocation.name}
                    </div>
                )}
            </div>

            {mapsKey && (
                <div className="exploreMapContainer">
                    <Wrapper apiKey={mapsKey} libraries={["places"]}>
                        <ExploreMap posts={posts} selectedLocation={selectedLocation} />
                    </Wrapper>
                </div>
            )}

            <div className="exploreResults">
                {loading && (
                    <div className="exploreLoading">Searching for adventures...</div>
                )}
                {!loading && searched && posts.length === 0 && (
                    <div className="exploreEmpty">
                        <p>No adventures posted here yet.</p>
                        <p>Be the first to share what you discovered!</p>
                    </div>
                )}
                {!loading && posts.length > 0 && (
                    <>
                        <h3 className="exploreResultsTitle">
                            {posts.length} adventure{posts.length !== 1 ? "s" : ""} found
                            {selectedLocation ? ` near ${selectedLocation.name}` : ""}
                        </h3>
                        <div className="exploreGrid">
                            {posts.map((post) => (
                                <PostCard key={post._id} post={post} />
                            ))}
                        </div>
                    </>
                )}
                {!loading && !searched && (
                    <div className="explorePrompt">
                        <UilMapMarker size="48" />
                        <h3>Where are you headed?</h3>
                        <p>Search for a destination to discover what adventures await you there.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Explore;
