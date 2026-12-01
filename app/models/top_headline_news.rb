class TopHeadlineNews < ApplicationRecord
    validates_presence_of :data

    CACHE_FOR = 1.hour

    # Always returns a record: fresh if the API call succeeds, otherwise the most
    # recent cached headlines, or an unsaved empty record if nothing is cached.
    def self.fetch_data
        most_recent_top_headline_news = TopHeadlineNews.order(created_at: :desc).limit(1).take

        if most_recent_top_headline_news.blank? || Time.now - most_recent_top_headline_news.created_at.utc > CACHE_FOR
            # news about the stocks in the app (Alpaca's unfiltered feed is mostly small-cap analyst notes)
            articles = AlpacaClient.news_articles(symbols: Stock.pluck(:symbol), limit: 5)
            most_recent_top_headline_news = TopHeadlineNews.create(data: articles) if articles.present?
        end

        most_recent_top_headline_news || TopHeadlineNews.new(data: [])
    end
end
