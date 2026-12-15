import React, { useEffect, useState } from "react";
import NewsComponent from "../other/NewsComponent";
import GraphComponent, { dayChange } from "../other/graph_component";
import { useDispatch, useSelector } from "react-redux";
import DashNavBar from "../nav/dash_nav_bar";
import { fetchPortfolios } from "../../actions/portfolio_actions";
import DashMainSidebar from "./dash_main_sidebar";
import GraphSkeleton from "../other/GraphSkeleton";
import SidebarSkeleton from "../other/SidebarSkeleton";
import LoadError from "../other/LoadError";

const Dashboard = () => {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.session.id);

  useEffect(() => {
    dispatch(fetchPortfolios(currentUser));
  }, []);

  const user = useSelector((state) => state.session.id);

  const portfolios = useSelector((state) => {
    return state.entities.portfolios;
  });

  const portfolioLoading = useSelector(
    (state) => state.loading.portfolioLoader
  );

  if (!user || !currentUser) return null;

  const { portfolioGraph } = portfolios;

  // the skeleton is only for when there's nothing to show yet; a refresh keeps the old data up
  const renderPortfolio = () => {
    if (portfolioGraph) {
      return (
        <>
          <GraphComponent
            stock={{
              ...dayChange(portfolioGraph, portfolioGraph.length - 1),
              price: portfolioGraph[portfolioGraph.length - 1].vw,
              chart: portfolioGraph,
            }}
          />
          <aside className="stock-sidebar-container">
            <DashMainSidebar />
          </aside>
        </>
      );
    }
    if (portfolioLoading === false) {
      return (
        <LoadError
          message="We couldn't load your portfolio."
          onRetry={() => dispatch(fetchPortfolios(currentUser))}
        />
      );
    }
    return (
      <>
        <GraphSkeleton label="Loading your portfolio" />
        <aside className="stock-sidebar-container">
          <SidebarSkeleton />
        </aside>
      </>
    );
  };

  return (
    <>
      <header>
        <DashNavBar
          currentUser={currentUser}
          cashAvailable={portfolios.cashAvailable}
          portfolios={portfolios}
        />
      </header>
      <main className="functional-component-container">
        <section className="main">
          <div className="functional-component-container-top">
            {renderPortfolio()}
          </div>

          <NewsComponent />
        </section>
      </main>
    </>
  );
};

export default Dashboard;
