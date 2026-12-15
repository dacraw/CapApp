import React, { useEffect } from "react";
import GraphComponent from "../other/graph_component";
import AboutComponent from "./about_component";
import NewsComponent from "./news_component";
import { useMatch } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchStock } from "../../actions/stock_actions";
import DashNavBar from "../nav/dash_nav_bar";
import { fetchPortfolios } from "../../actions/portfolio_actions";
import StockShowSidebar from "./stock_show_sidebar";
import GraphSkeleton from "../other/GraphSkeleton";
import SidebarSkeleton from "../other/SidebarSkeleton";
import LoadError from "../other/LoadError";

// Stands in for the "About" section
const AboutSkeleton = () => (
  <div className="skeleton-group" aria-hidden="true">
    <div className="skeleton" style={{ width: "20%", height: "1.75em" }}></div>
    <div className="skeleton"></div>
    <div className="skeleton"></div>
    <div className="skeleton" style={{ width: "60%" }}></div>
  </div>
);

const StockShow = () => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.session.id);
  const match = useMatch("/stocks/:symbol");

  const symbol = match.params.symbol.toUpperCase();

  useEffect(() => {
    dispatch(fetchPortfolios(currentUser));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchStock(symbol));
  }, [symbol]);

  const stocks = useSelector((state) => state.entities.stocks);
  const stock = stocks[symbol];

  const portfolios = useSelector((state) => {
    return state.entities.portfolios;
  });

  const failed = useSelector((state) => state.loading.failedStock === symbol);

  // stocks from the search list only have a symbol and company until they're fetched
  const loaded = !!stock && !!stock.about;

  const renderStock = () => {
    if (loaded) {
      return (
        <>
          <div className="functional-component-container-top">
            <GraphComponent stock={stock} />
            <aside className="stock-sidebar-container">
              <StockShowSidebar />
            </aside>
          </div>

          <main className="stock-show-container">
            <AboutComponent about={stock.about} />
            <NewsComponent news={stock.news} rateLimited={stock.newsRateLimited} />
          </main>
        </>
      );
    }
    if (failed) {
      return (
        <LoadError
          message={`We couldn't load ${symbol}.`}
          onRetry={() => dispatch(fetchStock(symbol))}
        />
      );
    }
    return (
      <>
        <div className="functional-component-container-top">
          <GraphSkeleton label={`Loading ${symbol}`} />
          <aside className="stock-sidebar-container">
            <SidebarSkeleton />
          </aside>
        </div>
        <AboutSkeleton />
      </>
    );
  };

  return (
    <>
      <header>
        <DashNavBar
          currentUser={currentUser}
          cashAvailable={portfolios.cashAvailable}
          stocks={stocks}
          portfolios={portfolios}
        />
      </header>
      <main className="functional-component-container">
        <section className="main">{renderStock()}</section>
      </main>
    </>
  );
};

export default StockShow;
