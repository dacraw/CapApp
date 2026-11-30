class CompanyNews < ApplicationRecord
    belongs_to :stock
    validates_presence_of :data

    # Returns a new record, or nil if the API call failed.
    def self.fetch_data stock
        articles = ExternalApi.get_json("https://newsapi.org/v2/everything?qInTitle=#{CGI.escape(stock.company.to_s)}&sortBy=popularity&apiKey=#{ENV['NEWS_API_KEY']}&pageSize=5")&.dig('articles')
        return nil if articles.nil?

        CompanyNews.create(
            stock: stock,
            # some articles can have a "removed" status, let's exclude them
            data: articles.reject {|article| article["url"] == "https://removed.com"}
        )
    end
end
