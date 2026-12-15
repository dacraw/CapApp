import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { createWatchedStock } from "../../actions/watchedStockActions";
import PendingButton from "../other/PendingButton";

const AddWatchedStock = ({ watchlistId, watchedStocks }) => {
  const dispatch = useDispatch();
  const [symbol, setSymbol] = useState("");
  const stocks = useSelector((state) => state.entities.stocks);

  const loadingStocks = useSelector(
    ({ loading }) => !!loading.stocksLoader && !loading.stocksLoaded
  );
  const isAdding = useSelector(
    (state) => !!state.loading.pending.addWatchedStock
  );

  // a stock can only be on a watchlist once
  const watchedSymbols = new Set(watchedStocks.map((stock) => stock.symbol));
  const availableStocks = Object.values(stocks)
    .filter((stock) => stock.id && !watchedSymbols.has(stock.symbol))
    .sort((a, b) => a.symbol.localeCompare(b.symbol));
  // once the chosen stock is added it leaves the list, which clears the selection
  const selected = availableStocks.find((stock) => stock.symbol === symbol);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selected) return;
    dispatch(
      createWatchedStock({ stock_id: selected.id, watchlist_id: watchlistId })
    );
  };

  return (
    <form className="add-watched-stock" onSubmit={handleSubmit}>
      <select
        aria-label="Stock to add"
        disabled={loadingStocks || isAdding}
        value={selected ? symbol : ""}
        onChange={(e) => setSymbol(e.currentTarget.value)}
      >
        <option value="" disabled>
          {loadingStocks ? "Loading stocks…" : "Select a stock"}
        </option>
        {availableStocks.map((stock) => (
          <option key={stock.symbol} value={stock.symbol}>
            {stock.symbol} – {stock.company}
          </option>
        ))}
      </select>
      <PendingButton
        className="generic"
        type="submit"
        pending={isAdding}
        pendingText="Adding…"
        disabled={!selected}
      >
        Add Stock
      </PendingButton>
    </form>
  );
};

export default AddWatchedStock;
