import React from "react";
import { Link } from "react-router";
import DashMainSidebarGraph from "./DashMainSidebarGraph";
import { useSelector, useDispatch } from "react-redux";
import { deleteWatchlist } from "../../actions/watchlistActions";
import Spinner from "../other/Spinner";

export default (props) => {
  const { watchlist } = props;

  const showOptions = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const watchlistID = e.currentTarget.getAttribute("data-key");
    $(`.watchlist-options-${watchlistID}`).toggle();
  };

  const dispatch = useDispatch();
  const isDeleting = useSelector(
    (state) => !!state.loading.pending[`deleteWatchlist:${watchlist.id}`]
  );

  const hideOptions = () => {
    $(".watchlist-sidebar-options").hide();
  };

  return (
    <div className={isDeleting ? "is-pending" : ""} aria-busy={isDeleting}>
      <Link
        onMouseEnter={() => hideOptions()}
        className="watchlist"
        to={`watchlist/${watchlist.id}`}
      >
        <i className="fas fa-lightbulb"></i>
        <h2 className="watchlist-title">{watchlist.title}</h2>
        {isDeleting && <Spinner label="Deleting watchlist" />}
        <i
          onClick={showOptions}
          key={watchlist.id}
          data-key={watchlist.id}
          className="fas fa-ellipsis-h"
        >
          <div
            className={`watchlist-sidebar-options watchlist-options-${watchlist.id}`}
          >
            <button
              onClick={() => dispatch(deleteWatchlist(watchlist.id))}
              type="button"
            >
              <i className="far fa-times-circle"></i>Delete List
            </button>
          </div>
        </i>
      </Link>
    </div>
  );
};
