require "net/http"

class DailyStockQuote < ApplicationRecord
    validates_presence_of :date_start, :date_end, :data
    
    belongs_to :stock

    scope :current, -> { where("created_at >= ?", Time.now.utc.beginning_of_day).order(created_at: :desc).limit(1) }

    def self.current_time_eastern
        Time.now.utc.in_time_zone('Eastern Time (US & Canada)')
    end

    def self.todays_market_close_time_eastern
        Time
            .now
            .in_time_zone('Eastern Time (US & Canada)')
            # using 40 mins to give api time to update after market close
            .change(hour: 16, min: 40)
    end

    def self.market_has_closed?
        DailyStockQuote.current_time_eastern >= DailyStockQuote.todays_market_close_time_eastern
    end

    def self.fetch_daily_data(stock_ticker)
        stock = Stock.find_by_symbol(stock_ticker)
        if stock.blank?
            raise ArgumentError, "Stock #{stock_ticker} doesn't exist in database"
        end

        data = ExternalApi.get_json "https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=#{stock_ticker}&apikey=#{ENV['ALPHA_VANTAGE_KEY']}"
        time_series = data&.dig('Time Series (Daily)')

        # Alpha Vantage reports bad keys and rate limits as a 200 with a "Note"/"Information"
        # message instead of data. Fall back to the most recent cached quote (may be nil).
        if time_series.blank?
            Rails.logger.warn "[DailyStockQuote] no data for #{stock_ticker}: #{data.inspect.truncate(300)}"
            return stock.daily_stock_quotes.order(created_at: :desc).first
        end

        date_start = time_series.keys.last
        date_end = time_series.keys.first

        reduced_data = {
            **data,
            "Time Series (Daily)": time_series.entries[0..29].to_h
        }
        
        DailyStockQuote.create(
            date_start: date_start,
            date_end: date_end,
            stock: stock,
            # reduce amt of data stored to last 29 entries; 
            # note that weekends are excluded from api data anyways, so this is a convervative clip
            data: reduced_data
        )
    end

    def time_series
        data&.dig("Time Series (Daily)") || {}
    end

    def construct_stock_daily_graph
        chart = []
        last_price = nil

        return chart if time_series.empty?

        most_recent_date = time_series.keys.first
        end_date = Time.parse(most_recent_date)
        start_date = end_date - 30.days 


        (start_date.to_i..end_date.to_i).step(1.day).each do |seconds|
            date_time = Time.at(seconds)

            value_at_date = time_series[date_time.strftime("%Y-%m-%d")]

            if value_at_date
                value = value_at_date["4. close"] ? value_at_date["4. close"] : value_at_date["1. open"]
                chart << { label: date_time.strftime("%Y-%m-%d"), vw: value}
                last_price = value
            else
                chart << { label: date_time.strftime("%Y-%m-%d"), vw: last_price}
            end
        end

        chart
    end
end
