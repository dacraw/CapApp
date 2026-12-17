class Stock < ApplicationRecord
    validates :symbol, uniqueness: true

    has_many :daily_prices
    has_many :company_abouts
    has_many :company_news

    CHART_DAYS = 30
    # Enough for the main graph's longest range (1Y); the graph slices out the shorter ones.
    # Needs a year of daily_prices: backfill once with bin/rails 'prices:refresh[370]'.
    RANGE_CHART_DAYS = 366

    # One point per trading day for the CHART_DAYS days ending on the latest
    # trading day (no weekends or holidays, like other trading sites).
    # Returns [{ label: "YYYY-MM-DD", vw: Float }, ...], or [] if there are no prices.
    def daily_chart(days: CHART_DAYS)
        Stock.daily_charts([self], days: days).fetch(id, [])
    end

    # Builds daily_chart for many stocks with one query. Returns { stock_id => chart }.
    def self.daily_charts(stocks, days: CHART_DAYS)
        stock_ids = stocks.map(&:id)
        latest_date = DailyPrice.where(stock_id: stock_ids).maximum(:date)
        return {} unless latest_date

        start_date = latest_date - days
        # look back a little further so the first point has a price to carry forward
        closes = DailyPrice
            .where(stock_id: stock_ids, date: (start_date - 7)..latest_date)
            .order(:date)
            .pluck(:stock_id, :date, :close)
            .group_by(&:first)

        trading_dates = DailyPrice.trading_dates(start_date..latest_date)

        stock_ids.index_with do |stock_id|
            closes_by_date = (closes[stock_id] || []).to_h { |_, date, close| [date, close.to_f] }
            next [] if closes_by_date.empty?

            last_close = closes_by_date.select { |date, _| date < start_date }.max_by(&:first)&.last
            # carry the last close over a day this stock didn't trade (e.g. a halt)
            trading_dates.map do |date|
                last_close = closes_by_date.fetch(date, last_close)
                { label: date.iso8601, vw: last_close }
            end
        end
    end

    # The two most recent trading-day closes: { price:, previous_price: }, or nil if fewer than two exist.
    def latest_prices
        closes = daily_prices.order(date: :desc).limit(2).pluck(:close).map(&:to_f)
        return nil if closes.length < 2

        { price: closes[0], previous_price: closes[1] }
    end

    # The latest close and its change from the close before, for every stock, with one query.
    # Returns { stock_id => { price:, percentage_change:, date: } }, leaving out
    # stocks with fewer than two closes (like latest_prices).
    def self.latest_prices_by_stock_id
        ranked = DailyPrice.select(
            :stock_id, :date, :close,
            "ROW_NUMBER() OVER (PARTITION BY stock_id ORDER BY date DESC) AS recency"
        )
        closes = DailyPrice
            .from(ranked, :daily_prices)
            .where("recency <= 2")
            .order(date: :desc)
            .pluck(:stock_id, :date, :close)
            .group_by(&:first)

        closes.select { |_, rows| rows.length == 2 }.transform_values do |rows|
            (_, date, close), (_, _, previous_close) = rows
            price = close.to_f
            previous_price = previous_close.to_f

            {
                price: price,
                percentage_change: ((price - previous_price) / previous_price * 100).round(2),
                date: date
            }
        end
    end

    def cached_company_about
        cached_company_about = company_abouts.order(created_at: :desc).limit(1).take

        if (cached_company_about.present? && (Time.now.utc - cached_company_about.created_at.utc > 6.months)) || cached_company_about.blank?
            cached_company_about = CompanyAbout.fetch_data(self) || cached_company_about
        end

        cached_company_about || CompanyAbout.new(stock: self, data: CompanyAbout::UNAVAILABLE)
    end

    def cached_company_news
        cached_company_news = company_news.order(created_at: :desc).limit(1).take

        if (cached_company_news.present? && (Time.now.utc - cached_company_news.created_at.utc > 1.hour)) || cached_company_news.blank?
            begin
                cached_company_news = CompanyNews.fetch_data(self) || cached_company_news
            rescue ExternalApi::RateLimited
                rate_limited = true
            end
        end

        news = cached_company_news || CompanyNews.new(stock: self, data: [])
        news.rate_limited = rate_limited.present?
        news
    end
end
