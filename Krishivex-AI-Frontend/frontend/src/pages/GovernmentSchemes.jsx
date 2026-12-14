import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Layout from "../components/Layout";
import api from "../services/api";
import "./GovernmentSchemes.css";

function GovernmentSchemes() {
  const [schemes, setSchemes] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [category, setCategory] =
    useState("All");

  const [stateFilter, setStateFilter] =
    useState("All");

  const [selectedScheme, setSelectedScheme] =
    useState(null);

  const [lastUpdated, setLastUpdated] =
    useState(null);

  // ==========================================
  // LOAD GOVERNMENT SCHEMES
  // ==========================================
  const loadSchemes = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await api.get("/schemes", {
          params: {
            search:
              search.trim(),

            category:
              category === "All"
                ? ""
                : category,

            state:
              stateFilter === "All"
                ? ""
                : stateFilter,
          },
        });

      const schemeData =
        Array.isArray(response.data)
          ? response.data
          : response.data.schemes || [];

      setSchemes(schemeData);

      setLastUpdated(
        response.data.lastUpdated ||
          new Date().toISOString()
      );
    } catch (error) {
      console.error(
        "SCHEMES ERROR:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data?.message ||
          "Unable to load government schemes."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SEARCH DEBOUNCE
  // ==========================================
  useEffect(() => {
    const timer =
      setTimeout(() => {
        loadSchemes();
      }, 350);

    return () =>
      clearTimeout(timer);
  }, [
    search,
    category,
    stateFilter,
  ]);

  // ==========================================
  // CATEGORY COUNTS
  // ==========================================
  const categoryCounts =
    useMemo(() => {
      const counts = {};

      schemes.forEach((scheme) => {
        const schemeCategory =
          scheme.category ||
          "Other";

        counts[schemeCategory] =
          (counts[
            schemeCategory
          ] || 0) + 1;
      });

      return counts;
    }, [schemes]);

  // ==========================================
  // SCHEME ICON
  // ==========================================
  const getSchemeIcon = (
    schemeCategory
  ) => {
    const icons = {
      "Financial Support":
        "₹",

      "Crop Insurance":
        "🛡",

      "Agricultural Credit":
        "💳",

      "Soil Health":
        "🌱",

      Infrastructure:
        "🏗",
    };

    return (
      icons[schemeCategory] ||
      "🌾"
    );
  };

  // ==========================================
  // OPEN WEBSITE
  // ==========================================
  const openOfficialWebsite = (
    url
  ) => {
    if (!url) {
      return;
    }

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================
  const formatDate = (date) => {
    if (!date) {
      return "Recently";
    }

    return new Date(
      date
    ).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  return (
    <Layout>
      <div className="gov-schemes-page">

        {/* ==================================
            HERO HEADER
        ================================== */}
        <section className="gov-schemes-hero">

          <div className="gov-hero-icon">
            🏛
          </div>

          <div className="gov-hero-content">

            <span className="gov-hero-label">
              FARMER SUPPORT PROGRAMS
            </span>

            <h1>
              Government Schemes
            </h1>

            <p>
              Discover financial
              assistance, crop
              insurance, agricultural
              credit and government
              support programs for
              farmers.
            </p>

          </div>

          <div className="gov-hero-decoration">
            🌾
          </div>

        </section>

        {/* ==================================
            FILTER BAR
        ================================== */}
        <section className="gov-filter-card">

          <div className="gov-search-box">

            <span className="gov-search-icon">
              ⌕
            </span>

            <input
              type="text"
              placeholder=
                "Search government schemes..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

            {search && (
              <button
                type="button"
                className="gov-clear-search"
                onClick={() =>
                  setSearch("")
                }
              >
                ×
              </button>
            )}

          </div>

          <div className="gov-select-wrapper">

            <span>
              ▦
            </span>

            <select
              value={category}
              onChange={(event) =>
                setCategory(
                  event.target.value
                )
              }
            >
              <option value="All">
                All Categories
              </option>

              <option value="Financial Support">
                Financial Support
              </option>

              <option value="Crop Insurance">
                Crop Insurance
              </option>

              <option value="Agricultural Credit">
                Agricultural Credit
              </option>

              <option value="Soil Health">
                Soil Health
              </option>

              <option value="Infrastructure">
                Infrastructure
              </option>

            </select>

          </div>

          <div className="gov-select-wrapper">

            <span>
              📍
            </span>

            <select
              value={stateFilter}
              onChange={(event) =>
                setStateFilter(
                  event.target.value
                )
              }
            >
              <option value="All">
                All States
              </option>

              <option value="Uttar Pradesh">
                Uttar Pradesh
              </option>

              <option value="Bihar">
                Bihar
              </option>

              <option value="Madhya Pradesh">
                Madhya Pradesh
              </option>

              <option value="Rajasthan">
                Rajasthan
              </option>

              <option value="Punjab">
                Punjab
              </option>

              <option value="Haryana">
                Haryana
              </option>

            </select>

          </div>

          <div className="gov-last-updated">

            <span className="gov-refresh-icon">
              ↻
            </span>

            <div>
              <small>
                Last Updated
              </small>

              <strong>
                {formatDate(
                  lastUpdated
                )}
              </strong>
            </div>

          </div>

        </section>

        {/* ==================================
            MAIN CONTENT
        ================================== */}
        <div className="gov-schemes-layout">

          {/* ==================================
              LEFT CONTENT
          ================================== */}
          <main className="gov-schemes-main">

            <div className="gov-results-header">

              <div>

                <h2>
                  <span>
                    {schemes.length}
                  </span>{" "}
                  Schemes Available
                </h2>

                <p>
                  Verified farmer
                  support programs
                  available in the
                  Krishivex AI
                  database.
                </p>

              </div>

              <div className="gov-live-badge">

                <span>
                </span>

                Active Schemes

              </div>

            </div>

            {/* Loading */}
            {loading && (
              <div className="gov-state-card">

                <div className="gov-loader">
                </div>

                <h3>
                  Loading Government
                  Schemes
                </h3>

                <p>
                  Please wait while we
                  retrieve the latest
                  information.
                </p>

              </div>
            )}

            {/* Error */}
            {!loading &&
              error && (
                <div className="gov-state-card gov-error-card">

                  <div className="gov-state-icon">
                    ⚠
                  </div>

                  <h3>
                    Unable to Load
                    Schemes
                  </h3>

                  <p>
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={
                      loadSchemes
                    }
                  >
                    Try Again
                  </button>

                </div>
              )}

            {/* Empty */}
            {!loading &&
              !error &&
              schemes.length ===
                0 && (
                <div className="gov-state-card">

                  <div className="gov-state-icon">
                    🔍
                  </div>

                  <h3>
                    No Schemes Found
                  </h3>

                  <p>
                    Try another search
                    term or change your
                    filters.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setCategory(
                        "All"
                      );
                      setStateFilter(
                        "All"
                      );
                    }}
                  >
                    Clear Filters
                  </button>

                </div>
              )}

            {/* ==================================
                SCHEME CARDS
            ================================== */}
            {!loading &&
              !error &&
              schemes.map(
                (scheme) => (
                  <article
                    className="gov-scheme-card"
                    key={scheme._id}
                  >

                    {/* Icon */}
                    <div className="gov-scheme-icon">

                      <span>
                        {getSchemeIcon(
                          scheme.category
                        )}
                      </span>

                    </div>

                    {/* Information */}
                    <div className="gov-scheme-content">

                      <div className="gov-scheme-title-row">

                        <h2>
                          {
                            scheme.name
                          }
                        </h2>

                        <span className="gov-status-badge">
                          <i>
                          </i>

                          {scheme.status ||
                            "Active"}
                        </span>

                        {scheme.isFeatured && (
                          <span className="gov-featured-badge">
                            ★ Featured
                          </span>
                        )}

                      </div>

                      <p className="gov-scheme-description">
                        {
                          scheme.description
                        }
                      </p>

                      {/* Metadata */}
                      <div className="gov-scheme-meta">

                        <div>
                          <span>
                            🏛
                          </span>

                          <p>
                            {scheme.ministry ||
                              "Government of India"}
                          </p>
                        </div>

                        <div>
                          <span>
                            📍
                          </span>

                          <p>
                            {scheme.state ||
                              "All India"}
                          </p>
                        </div>

                        <div>
                          <span>
                            📅
                          </span>

                          <p>
                            {scheme.deadline ||
                              "Ongoing"}
                          </p>
                        </div>

                      </div>

                      {/* Benefit */}
                      {scheme.benefits && (
                        <div className="gov-benefit-row">

                          <strong>
                            Key Benefit:
                          </strong>

                          <span>
                            {
                              scheme.benefits
                            }
                          </span>

                        </div>
                      )}

                      {/* Category */}
                      <div className="gov-scheme-tags">

                        <span className="gov-category-tag">
                          {
                            scheme.category ||
                            "Agriculture"
                          }
                        </span>

                      </div>

                    </div>

                    {/* Actions */}
                    <div className="gov-scheme-actions">

                      <button
                        type="button"
                        className="gov-details-btn"
                        onClick={() =>
                          setSelectedScheme(
                            scheme
                          )
                        }
                      >
                        <span>
                          ⓘ
                        </span>

                        View Details
                      </button>

                      {(
                        scheme.applicationUrl ||
                        scheme.officialWebsite
                      ) && (
                        <button
                          type="button"
                          className="gov-website-btn"
                          onClick={() =>
                            openOfficialWebsite(
                              scheme.applicationUrl ||
                                scheme.officialWebsite
                            )
                          }
                        >
                          Official Website

                          <span>
                            ↗
                          </span>
                        </button>
                      )}

                    </div>

                  </article>
                )
              )}

          </main>

          {/* ==================================
              RIGHT SIDEBAR
          ================================== */}
          <aside className="gov-schemes-sidebar">

            <div className="gov-info-card">

              <div className="gov-info-icon">
                ★
              </div>

              <div>

                <h3>
                  Why These Schemes
                  Matter
                </h3>

                <p>
                  Government schemes
                  provide financial
                  support, insurance,
                  infrastructure and
                  resources to help
                  farmers improve
                  productivity.
                </p>

              </div>

            </div>

            {/* Categories */}
            <div className="gov-sidebar-card">

              <h3>
                <span>
                  ▦
                </span>

                Categories
              </h3>

              <button
                type="button"
                className={
                  category === "All"
                    ? "gov-category-item active"
                    : "gov-category-item"
                }
                onClick={() =>
                  setCategory("All")
                }
              >
                <span>
                  All Categories
                </span>

                <strong>
                  {schemes.length}
                </strong>
              </button>

              {Object.entries(
                categoryCounts
              ).map(
                ([
                  item,
                  count,
                ]) => (
                  <button
                    type="button"
                    key={item}
                    className={
                      category === item
                        ? "gov-category-item active"
                        : "gov-category-item"
                    }
                    onClick={() =>
                      setCategory(
                        item
                      )
                    }
                  >
                    <span>
                      {item}
                    </span>

                    <strong>
                      {count}
                    </strong>
                  </button>
                )
              )}

            </div>

            {/* Help */}
            <div className="gov-sidebar-card gov-help-card">

              <div className="gov-help-title">

                <span>
                  ?
                </span>

                <h3>
                  Need Help?
                </h3>

              </div>

              <p>
                Check the official
                website of each scheme
                for current eligibility,
                documents and
                application details.
              </p>

            </div>

          </aside>

        </div>

        {/* ==================================
            DETAILS MODAL
        ================================== */}
        {selectedScheme && (
          <div
            className="gov-modal-overlay"
            onClick={() =>
              setSelectedScheme(
                null
              )
            }
          >

            <div
              className="gov-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="gov-modal-close"
                onClick={() =>
                  setSelectedScheme(
                    null
                  )
                }
              >
                ×
              </button>

              <div className="gov-modal-icon">
                {getSchemeIcon(
                  selectedScheme.category
                )}
              </div>

              <span className="gov-modal-category">
                {
                  selectedScheme.category
                }
              </span>

              <h2>
                {
                  selectedScheme.name
                }
              </h2>

              <p className="gov-modal-description">
                {
                  selectedScheme.description
                }
              </p>

              <div className="gov-modal-details">

                <div>
                  <span>
                    Ministry
                  </span>

                  <strong>
                    {
                      selectedScheme.ministry
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Available In
                  </span>

                  <strong>
                    {
                      selectedScheme.state
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Application
                  </span>

                  <strong>
                    {
                      selectedScheme.deadline
                    }
                  </strong>
                </div>

              </div>

              {selectedScheme.eligibility && (
                <div className="gov-modal-section">

                  <h3>
                    Eligibility
                  </h3>

                  <p>
                    {
                      selectedScheme.eligibility
                    }
                  </p>

                </div>
              )}

              {selectedScheme.benefits && (
                <div className="gov-modal-section">

                  <h3>
                    Key Benefits
                  </h3>

                  <p>
                    {
                      selectedScheme.benefits
                    }
                  </p>

                </div>
              )}

              <button
                type="button"
                className="gov-modal-website"
                onClick={() =>
                  openOfficialWebsite(
                    selectedScheme.applicationUrl ||
                      selectedScheme.officialWebsite
                  )
                }
              >
                Visit Official Website
                ↗
              </button>

            </div>

          </div>
        )}

      </div>
    </Layout>
  );
}

export default GovernmentSchemes;