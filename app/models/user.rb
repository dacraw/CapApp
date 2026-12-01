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

    def portfolio_value
        # Iterate through the stocks owned by the current user in their portfolio
        portfolios = self.portfolios
        symbols_in_portfolio = portfolios.group(:symbol).having('SUM(num_shares) > ?', 0).distinct.pluck(:symbol)

        stocks = Stock.where('stocks.symbol IN (?)', symbols_in_portfolio)

        # Daily closes for each owned stock over the window (plus a week before it,
        # so weekends/holidays at the start can carry the previous close forward)
        window_start = 30.days.ago.to_date
        closes = DailyPrice
            .joins(:stock)
            .where(stock_id: stocks.select(:id), date: (window_start - 7)..)
            .order(:date)
            .pluck("stocks.symbol", :date, :close)
            .group_by(&:first)
            .transform_values { |rows| rows.to_h { |_, date, close| [date, close.to_f] } }

        # Form the JSON object for the frontend
        arr = []
        last_close = {}
        (30.days.ago.to_i..Time.now.to_i).step(1.day).each do |seconds|
            date_time = Time.at(seconds)
            date = date_time.to_date

            closes.each do |symbol, closes_by_date|
                last_close[symbol] = closes_by_date[date] if closes_by_date.key?(date)
                last_close[symbol] ||= closes_by_date.select { |d, _| d < date }.max_by(&:first)&.last
            end

            previous_transactions = portfolios.filter {|transaction| transaction[:created_at] <= date_time.utc}
            value = 0
            previous_transactions.each do |transaction|
                # fall back to the purchase price when there's no market price yet
                price = last_close[transaction[:symbol]] || transaction[:stock_price].to_f
                value += transaction[:num_shares] * price
            end

            percentage_change = 0.00

            if arr.length > 0
                previous_value = arr[-1][:vw]

                percentage_change = (value - previous_value) / previous_value * 100 if previous_value != 0
            end
            arr << { label: date_time.strftime("%Y-%m-%d"), vw: value, percentageChange: percentage_change.round(2) }
        end

        arr
    end
end



