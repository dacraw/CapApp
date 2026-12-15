import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../actions/session_actions.js";
import { Link, useLocation, useParams } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGripLines,
  faWindowClose,
  faNewspaper,
  faUserCircle,
} from "@fortawesome/free-solid-svg-icons";
import { fetchStocks } from "../../actions/stock_actions.js";
import StockSearch from "./stock_search.jsx";
import { usdFormatter } from "../util/moneyUtil.js";
import Spinner from "../other/Spinner";

const DashNavBar = () => {
  const dispatch = useDispatch();
  const userLogout = () => dispatch(logout());
  const [showMobileNav, setShowMobileNav] = useState(false);

  const currentUser = useSelector((state) => state.session.id);

  const cashAvailable = useSelector(
    (state) => state.entities.portfolios.cashAvailable
  );

  useEffect(() => {
    dispatch(fetchStocks());
  }, []);
  const stocks = useSelector((state) => state.entities.stocks);
  const portfolios = useSelector((state) => state.entities.portfolios);

  const loggingOut = useSelector((state) => !!state.loading.pending.logout);

  if (!currentUser || !stocks) return null;

  // the nav shows right away; only the amounts wait for the portfolio
  const amountSkeleton = <span className="skeleton skeleton-amount"></span>;
  const portfolioValue = cashAvailable
    ? usdFormatter.format(portfolios.portfolioValue)
    : amountSkeleton;

  const handleLogout = (e) => {
    // a click on the window closes the dropdown, which would hide the spinner
    e.stopPropagation();
    if (!loggingOut) userLogout();
  };
  const logoutLabel = loggingOut ? (
    <span key="pending" className="pending-label">
      <Spinner /> Logging out…
    </span>
  ) : (
    <span key="idle">
      <i className="fas fa-sign-out-alt"></i>Logout
    </span>
  );

  return (
    <>
      <div className="dashboard-nav-container">
        <Link to="/">
          <img className="logo" src={window.logoNoText} />
        </Link>

        <StockSearch stocks={stocks} />

        <div className="dashboard-nav-mobile">
          <div onClick={() => setShowMobileNav(true)}>
            <FontAwesomeIcon icon={faGripLines} />
          </div>
        </div>

        <section className="content">
          <ul className="links">
            <li>
              <a href="https://dacraw.github.io/" target="_blank">
                Personal Site
              </a>
            </li>
            <li>
              <a href="https://github.com/dacraw" target="_blank">
                Github
              </a>
            </li>
            <li>
              <a
                href="http://www.linkedin.com/in/doug-a-crawford"
                target="_blank"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <Link to="/dashboard">Portfolio</Link>
            </li>
            <li className="account-dropdown">
              <a
                onClick={(e) => {
                  e.stopPropagation();
                  $(e.currentTarget).next().fadeToggle(200);
                }}
              >
                Account
              </a>
              <ul className="account-options" id="dash-nav-account-options">
                <li>
                  <div className="summary">
                    {" "}
                    <h3>{currentUser.username}</h3>
                    <div className="double-col">
                      <div>
                        <h4 id="dashboard-nav-pv">
                          {portfolioValue}
                        </h4>
                        <h5>Portfolio Value</h5>
                      </div>
                      <div>
                        <h4>{cashAvailable || amountSkeleton}</h4>
                        <h5>Cash Available</h5>
                      </div>
                    </div>
                  </div>
                </li>
                <hr />
                <li>
                  <a onClick={handleLogout}>{logoutLabel}</a>
                </li>
              </ul>
            </li>
          </ul>
        </section>
      </div>
      {showMobileNav && (
        <div className="dash-nav-container-mobile">
          <div className="dash-nav-mobile-content">
            <FontAwesomeIcon
              onClick={() => setShowMobileNav(false)}
              className="close-mobile-nav"
              icon={faWindowClose}
            />
            <div>
              <FontAwesomeIcon icon={faNewspaper} />
              <a href="https://dacraw.github.io/" target="_blank">
                Personal Site
              </a>
            </div>
            <div>
              <img src={window.githubLogo} />
              <a href="https://github.com/dacraw" target="_blank">
                Github
              </a>
            </div>

            <div>
              <img src={window.linkedinLogo} />
              <a
                href="http://www.linkedin.com/in/doug-a-crawford"
                target="_blank"
              >
                LinkedIn
              </a>
            </div>

            <div>
              <FontAwesomeIcon icon={faUserCircle} />
              <Link to="/dashboard">View Your Portfolio</Link>
            </div>

            <div>
              <span>
                Portfolio Value:
                {portfolioValue}
              </span>
            </div>
            <div>
              <span>Cash Available: {cashAvailable || amountSkeleton}</span>
            </div>
            <div>
              <a onClick={handleLogout}>{logoutLabel}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashNavBar;
