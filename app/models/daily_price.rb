class DailyPrice < ApplicationRecord
    belongs_to :stock

    validates :date, :open, :close, presence: true
    validates :date, uniqueness: { scope: :stock_id }

    # How far back each refresh re-fetches. Re-fetching a window (not just "today")
    # means a missed or failed run is repaired by the next one, and the first run backfills.
    DEFAULT_REFRESH_DAYS = 45

    # Market days in `range`: the dates that have a close for any stock.
    # Charts plot only these, so weekends and holidays don't show as flat stretches.
    def self.trading_dates(range)
        where(date: range).distinct.order(:date).pluck(:date)
    end

    # Fetches daily bars for every stock from Alpaca and upserts them.
    # Called by `bin/rails prices:refresh` (run daily by GitHub Actions).
    # Returns the number of rows written.
    def self.refresh!(days: DEFAULT_REFRESH_DAYS, client: AlpacaClient.new)
        stocks_by_symbol = Stock.all.index_by(&:symbol)
        return 0 if stocks_by_symbol.empty?

        bars = client.daily_bars(stocks_by_symbol.keys, start_date: days.days.ago.to_date)
        now = Time.current

        rows = bars.flat_map do |symbol, symbol_bars|
            stock = stocks_by_symbol[symbol]
            next [] unless stock

            symbol_bars.map do |bar|
                { stock_id: stock.id, date: bar[:date], open: bar[:open], close: bar[:close], created_at: now, updated_at: now }
            end
        end

        return 0 if rows.empty?

        upsert_all(rows, unique_by: [:stock_id, :date], update_only: [:open, :close])
        rows.length
    end
end
