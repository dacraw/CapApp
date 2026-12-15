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
        <div className="skeleton-group" role="status">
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
        </div>
      </>
    );
  }
  const watchlistID = params.id;
  const watchlist = watchlists[watchlistID];
  let watchedStocks;

  if (watchlistID in watchlists && !!watchlist.watchedStocks) {
    watchedStocks = watchlist.watchedStocks;
  } else {
    watchedStocks = {};
  }
  return (
    <>
      <header>
        <DashNavBar />
      </header>
      <h1 className="watchlist-show-title">{watchlists[params.id].title}</h1>
      <h5 className="watchlist-show-num-items">
        {Object.keys(watchedStocks).length} items
      </h5>
      <table className="watchlist-show">
        <tbody>
          <AddWatchedStock params={params} />
          <tr>
            <th>Symbol</th>
            <th>Company</th>
            <th>Current Price</th>
            <th>Daily % Change</th>
            <th></th>
          </tr>
          {Object.keys(watchedStocks).length
            ? Object.values(watchedStocks).map((stock) => (
                <WatchlistStock key={stock.symbol} watchedStock={stock} />
              ))
            : ""}
        </tbody>
      </table>
    </>
  );
};
