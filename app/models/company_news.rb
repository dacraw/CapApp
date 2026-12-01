class CompanyNews < ApplicationRecord
    belongs_to :stock
    validates_presence_of :data

    # Returns a new record, or nil if the API call failed or found no articles.
    def self.fetch_data stock
        articles = AlpacaClient.news_articles(symbols: [stock.symbol], limit: 5)
        return nil if articles.blank?

        CompanyNews.create(stock: stock, data: articles)
    end
end
