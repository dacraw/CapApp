require 'net/http'

class User < ApplicationRecord
    validates :username, presence: { message: 'Please enter your email'}, email: {message: "Please enter a valid email."}, uniqueness: true
    validates :session_token, presence: true, uniqueness: true
    validates :fname, presence: { message: "Please enter your first name."}
    validates :lname, presence: { message: "Please enter your last name."}
    validates :password_digest, presence: true
    validates :password, length: { minimum: 6, message: "Your password must be at least 6 characters." }, allow_nil: true
    after_initialize :ensure_session_token
    attr_reader :password

    has_many :portfolios,
        foreign_key: :user_id,
        class_name: :Portfolio

    has_many :stocks,
        through: :portfolios,
        source: :stocks


    def self.find_by_credentials(username, password)
        user = User.find_by(username: username)
        return nil unless (user && user.is_password?(password))
        user
    end

    def is_password?(password)
        pw_dig = BCrypt::Password.new(self.password_digest)
        pw_dig.is_password?(password)
    end

    def self.generate_session_token
        SecureRandom::urlsafe_base64
    end

    def password=(password)
        @password = password
        self.password_digest = BCrypt::Password.create(password)
    end

    def ensure_session_token
        self.session_token ||= User.generate_session_token
    end

    def reset_session_token!
        self.update(session_token: User.generate_session_token)
        self.session_token
    end

    PORTFOLIO_CHART_DAYS = 30
    # Trades and daily closes are both bucketed by US market date
    MARKET_TIME_ZONE = "America/New_York"

    # Value of the stocks held at the end of each day, for the last `days` days.
    # Each day uses the shares held after that day's trades, times that day's close
    # (carried forward over weekends and holidays, and until the nightly price job
    # adds the latest close).
    # Returns [{ label: "YYYY-MM-DD", vw: Float }, ...]; the graph computes day-over-day changes
    def portfolio_value(days: PORTFOLIO_CHART_DAYS, today: Time.current.in_time_zone(MARKET_TIME_ZONE).to_date)
        start_date = today - days
        trades = portfolios.order(:created_at).to_a
        trades_by_date = trades.group_by { |trade| trade.created_at.in_time_zone(MARKET_TIME_ZONE).to_date }

        # Closes for every stock ever traded, not just the ones still held, plus a week
        # before the window so the first day has a close to carry forward
        closes = DailyPrice
            .joins(:stock)
            .where(stocks: { symbol: trades.map(&:symbol).uniq }, date: (start_date - 7)..today)
            .pluck("stocks.symbol", :date, :close)
            .group_by(&:first)
            .transform_values { |rows| rows.to_h { |_, date, close| [date, close.to_f] } }

        shares = Hash.new(0.0)
        last_price = {}

        # Holdings and prices as of the day before the window
        trades_by_date.each do |date, day_trades|
            next if date >= start_date

            day_trades.each do |trade|
                shares[trade.symbol] += trade.num_shares
                last_price[trade.symbol] = trade.stock_price.to_f if trade.stock_price
            end
        end
        closes.each do |symbol, closes_by_date|
            earlier = closes_by_date.select { |date, _| date < start_date }
            last_price[symbol] = earlier.max_by(&:first).last if earlier.any?
        end

        (start_date..today).map do |date|
            (trades_by_date[date] || []).each do |trade|
                shares[trade.symbol] += trade.num_shares
                # until a market close exists, value new holdings at the trade price
                last_price[trade.symbol] ||= trade.stock_price.to_f if trade.stock_price
            end
            closes.each do |symbol, closes_by_date|
                last_price[symbol] = closes_by_date[date] if closes_by_date.key?(date)
            end

            value = shares.sum { |symbol, count| count.abs < 0.0001 ? 0 : count * last_price.fetch(symbol, 0) }.round(2)
            { label: date.iso8601, vw: value }
        end
    end
end



