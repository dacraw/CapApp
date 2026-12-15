class CompanyNews < ApplicationRecord
    belongs_to :stock
    validates_presence_of :data

    # True when this is older news, shown because the news API limit was reached.
    attr_accessor :rate_limited

    # Returns a new record, or nil if the API call failed or found no articles.
    # Raises ExternalApi::RateLimited when the API limit is reached.
    def self.fetch_data stock
        articles = PolygonNews.articles(symbol: stock.symbol)
        return nil if articles.blank?

        CompanyNews.create(stock: stock, data: articles)
    end
end
