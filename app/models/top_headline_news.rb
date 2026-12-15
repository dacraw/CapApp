class TopHeadlineNews < ApplicationRecord
    validates_presence_of :data

    # True when this is older news, shown because the news API limit was reached.
    attr_accessor :rate_limited

    CACHE_FOR = 1.hour

    # Always returns a record: fresh if the API call succeeds, otherwise the most
    # recent cached headlines, or an unsaved empty record if nothing is cached.
    def self.fetch_data
        most_recent_top_headline_news = TopHeadlineNews.order(created_at: :desc).limit(1).take

        if most_recent_top_headline_news.blank? || Time.now - most_recent_top_headline_news.created_at.utc > CACHE_FOR
            begin
                articles = PolygonNews.articles
            rescue ExternalApi::RateLimited
                rate_limited = true
            end
            most_recent_top_headline_news = TopHeadlineNews.create(data: articles) if articles.present?
        end

        headlines = most_recent_top_headline_news || TopHeadlineNews.new(data: [])
        headlines.rate_limited = rate_limited.present?
        headlines
    end
end
