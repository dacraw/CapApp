import React from "react";
import { Link } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { deleteWatchedStock } from "../../actions/watchedStockActions";
import { formatDate } from "../other/graph_component";
import { usdFormatter } from "../util/moneyUtil";
import Spinner from "../other/Spinner";
import WatchlistRowSkeleton from "./WatchlistRowSkeleton";

const changeClass = (change) => {
  if (change > 0) return "positive";
  return change < 0 ? "negative" : "";
};

const WatchlistStock = ({ watchedStock }) => {
  const dispatch = useDispatch();
  const stockInfo = useSelector(
    (state) => state.entities.stocks[watchedStock.symbol]
  );
  const stocksLoading = useSelector(
    (state) => state.loading.stocksLoader !== false
  );
  const isDeleting = useSelector(
    (state) =>
      !!state.loading.pending[`deleteWatchedStock:${watchedStock.id}`]
  );

  if (!stockInfo) return stocksLoading ? <WatchlistRowSkeleton /> : null;

  const { symbol, company, price, percentageChange, priceDate } = stockInfo;
  // a stock has no price until the daily job has saved it
  const hasPrice = price != null && percentageChange != null;
  const stockPath = `/stocks/${symbol}`;

  return (
    <tr className={isDeleting ? "is-pending" : ""}>
      <td className="symbol">
        <Link to={stockPath}>{symbol}</Link>
      </td>
      <td className="company">
        <Link to={stockPath}>{company}</Link>
      </td>
      <td className="number">{hasPrice ? usdFormatter.format(price) : "—"}</td>
      <td className={`number ${hasPrice ? changeClass(percentageChange) : ""}`}>
        {hasPrice
          ? `${percentageChange > 0 ? "+" : ""}${percentageChange.toFixed(2)}%`
          : "—"}
      </td>
      <td className="number as-of">{priceDate ? formatDate(priceDate) : "—"}</td>
      <td className="remove">
        <button
          onClick={() => dispatch(deleteWatchedStock(watchedStock.id))}
          type="button"
          disabled={isDeleting}
          aria-label={`Remove ${symbol}`}
          title={`Remove ${symbol}`}
        >
          {isDeleting ? (
            <Spinner label="Removing stock" />
          ) : (
            // Font Awesome may replace the <i>, so React swaps this wrapper instead
            <span key="idle">
              <i className="fas fa-times"></i>
            </span>
          )}
        </button>
      </td>
    </tr>
  );
};

export default WatchlistStock;
