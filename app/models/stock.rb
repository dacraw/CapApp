class Stock < ApplicationRecord
    validates :symbol, uniqueness: true

    has_many :daily_stock_quotes
    has_many :company_abouts
    has_many :company_news

    def cached_quote
        cached_quote = daily_stock_quotes.current.first

        if (cached_quote.present? && (cached_quote.created_at.utc < DailyStockQuote.todays_market_close_time_eastern && DailyStockQuote.market_has_closed?)) || cached_quote.blank?
            cached_quote = DailyStockQuote.fetch_daily_data(self.symbol) || cached_quote
        end

        # nil when the API is unavailable and nothing has ever been cached
        cached_quote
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

        if (cached_company_news.present? && (Time.now.utc - cached_company_news.created_at.utc > 6.hours)) || cached_company_news.blank?
            cached_company_news = CompanyNews.fetch_data(self) || cached_company_news
        end

        cached_company_news || CompanyNews.new(stock: self, data: [])
    end
end
