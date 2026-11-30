class TopHeadlineNews < ApplicationRecord
    validates_presence_of :data

    # Always returns a record: fresh if the API call succeeds, otherwise the most
    # recent cached headlines, or an unsaved empty record if nothing is cached.
    def self.fetch_data
        most_recent_top_headline_news = TopHeadlineNews.order(created_at: :desc).limit(1).take

        if most_recent_top_headline_news.blank? || Time.now - most_recent_top_headline_news.created_at.utc > 6.hours
            articles = ExternalApi.get_json("https://newsapi.org/v2/top-headlines?category=business&country=us&apiKey=#{ENV['NEWS_API_KEY']}&pageSize=5")&.dig('articles')

            if articles.present?
                most_recent_top_headline_news = TopHeadlineNews.create(
                    # some articles can have a "removed" status, let's exclude them
                    data: articles.reject {|article| article["url"] == "https://removed.com"}
                )
            end
        end

        most_recent_top_headline_news || TopHeadlineNews.new(data: [])
    end
end
