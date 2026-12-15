import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import WatchlistStock from "./WatchlistStock";
import AddWatchedStock from "./AddWatchedStock";
import { Navigate, useParams } from "react-router";
import { fetchAllWatchlists } from "../../actions/watchlistActions";
import { fetchPortfolios } from "../../actions/portfolio_actions";
import DashNavBar from "../nav/dash_nav_bar";
import WatchlistRowSkeleton from "./WatchlistRowSkeleton";

export default () => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.session.id);
  useEffect(() => {
    dispatch(fetchAllWatchlists());
    // the nav bar shows the portfolio value and cash available
    dispatch(fetchPortfolios(currentUser));
  }, []);
  const params = useParams();
  const watchlists = useSelector((state) => state.entities.watchlists);
  const watchlistsLoading = useSelector(
    (state) => state.loading.watchlistLoader
  );

  if (!(params.id in watchlists)) {
    if (watchlistsLoading === false) {
      return <Navigate to="/dashboard" replace />;
    }
    return (
      <>
        <header>
          <DashNavBar />
        </header>
        <main className="functional-component-container">
          <section className="main skeleton-group" role="status">
            <span className="visually-hidden">Loading watchlist</span>
            <div
              className="skeleton"
              style={{ width: "30%", height: "2em" }}
            ></div>
            <table className="watchlist-show">
              <tbody>
                <WatchlistRowSkeleton />
                <WatchlistRowSkeleton />
                <WatchlistRowSkeleton />
              </tbody>
            </table>
          </section>
        </main>
      </>
    );
  }
  const watchlist = watchlists[params.id];
  const watchedStocks = Object.values(watchlist.watchedStocks || {});

  return (
    <>
      <header>
        <DashNavBar />
      </header>
      <main className="functional-component-container">
        <section className="main">
          <div className="watchlist-show-header">
            <div>
              <h1 className="watchlist-show-title">{watchlist.title}</h1>
              <h5 className="watchlist-show-num-items">
                {watchedStocks.length}{" "}
                {watchedStocks.length === 1 ? "stock" : "stocks"}
              </h5>
            </div>
            <AddWatchedStock
              watchlistId={params.id}
              watchedStocks={watchedStocks}
            />
          </div>
          {watchedStocks.length > 0 ? (
            <table className="watchlist-show">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th className="company">Company</th>
                  <th className="number">Last Close</th>
                  <th className="number">Daily Change</th>
                  <th className="number">As Of</th>
                  <th>
                    <span className="visually-hidden">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {watchedStocks.map((stock) => (
                  <WatchlistStock key={stock.id} watchedStock={stock} />
                ))}
              </tbody>
            </table>
          ) : (
            <p className="watchlist-show-empty">
              This watchlist is empty. Select a stock above to start tracking
              it.
            </p>
          )}
        </section>
      </main>
    </>
  );
};
